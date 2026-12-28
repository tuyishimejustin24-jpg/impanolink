const Category = require("../models/Category");

async function listCategories(_req, res) {
  try {
    const categories = await Category.find()
      .sort({ categoryName: 1 })
      .lean();

    return res.json({
      categories: categories.map((category) => ({
        id: category._id.toString(),
        name: category.categoryName,
        description: category.description,
        created_at: category.created_at,
      })),
    });
  } catch (error) {
    console.error("List categories error:", error.message);
    return res.status(500).json({ error: "Could not load categories." });
  }
}

async function createCategory(req, res) {
  const name =
    typeof req.body.categoryName === "string"
      ? req.body.categoryName.trim().replace(/\s+/g, " ")
      : "";
  const description =
    typeof req.body.description === "string" ? req.body.description.trim() : "";

  if (!name || name.length > 80) {
    return res.status(400).json({
      error: "Category name must contain between 1 and 80 characters.",
    });
  }
  if (description.length > 500) {
    return res
      .status(400)
      .json({ error: "Category description cannot exceed 500 characters." });
  }

  try {
    const normalizedName = name.toLocaleLowerCase("en");
    const existing = await Category.findOne({
      $or: [{ normalized_name: normalizedName }, { categoryName: name }],
    }).collation({ locale: "en", strength: 2 });
    if (existing) {
      return res.status(409).json({ error: "That category already exists." });
    }

    const category = await Category.create({
      categoryName: name,
      normalized_name: normalizedName,
      description,
      created_by: req.user.id,
    });

    return res.status(201).json({
      category: {
        id: category._id.toString(),
        name: category.categoryName,
        description: category.description,
        created_at: category.created_at,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "That category already exists." });
    }

    console.error("Create category error:", error.message);
    return res.status(500).json({ error: "Could not create the category." });
  }
}

module.exports = { createCategory, listCategories };
