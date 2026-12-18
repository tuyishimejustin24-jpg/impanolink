
// import { useState } from 'react'
// import {
//   X,
//   Plus,
//   Camera,
//   MapPin,
//   Tag,
//   ImagePlus,
//   Video,
//   CheckCircle2,
// } from 'lucide-react'

// const categories = [
//   'Technology',
//   'Fashion',
//   'Food',
//   'Photography',
//   'Design',
//   'Repairs',
//   'Education',
//   'Beauty',
//   'Other',
// ]

// export default function AddService({ onClose, onSubmit }) {
//   const [name, setName] = useState('')
//   const [category, setCategory] = useState('')
//   const [newCategory, setNewCategory] = useState('')
//   const [description, setDescription] = useState('')
//   const [location, setLocation] = useState('')
//   const [image, setImage] = useState(null)
//   const [video, setVideo] = useState(null)
//   const [imagePreview, setImagePreview] = useState('')
//   const [videoPreview, setVideoPreview] = useState('')
//   const [success, setSuccess] = useState(false)

//   function handleFile(event, type) {
//     const file = event.target.files?.[0]
//     if (!file) return

//     if (type === 'image') {
//       if (!file.type.startsWith('image/')) {
//         alert('Please select an image.')
//         return
//       }

//       if (file.size > 5 * 1024 * 1024) {
//         alert('Image must be smaller than 5MB.')
//         return
//       }

//       setImage(file)
//       setImagePreview(URL.createObjectURL(file))
//     }

//     if (type === 'video') {
//       if (!file.type.startsWith('video/')) {
//         alert('Please select a video.')
//         return
//       }

//       if (file.size > 50 * 1024 * 1024) {
//         alert('Video must be smaller than 50MB.')
//         return
//       }

//       setVideo(file)
//       setVideoPreview(URL.createObjectURL(file))
//     }
//   }

//   function handleSubmit(event) {
//     event.preventDefault()

//     const finalCategory =
//       category === 'Other' ? newCategory.trim() : category

//     if (!finalCategory) {
//       alert('Please choose or enter a category.')
//       return
//     }

//     onSubmit?.({
//       id: `custom-${Date.now()}`,
//       name: name.trim(),
//       category: finalCategory,
//       description: description.trim(),
//       location: location.trim(),
//       image,
//       video,
//       status: 'pending',
//     })

//     setSuccess(true)
//   }

//   return (
//     <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">

//       <div className="relative my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

//         {/* HEADER */}
//         <div className="sticky top-0 z-10 flex items-center justify-between bg-gradient-to-r from-blue-700 to-cyan-600 px-5 py-4 text-white">
//           <div>
//             <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
//               ImpanoLink
//             </p>
//             <h2 className="text-xl font-bold">Add Your Service</h2>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             className="rounded-full bg-white/15 p-2 hover:bg-white/25"
//           >
//             <X size={20} />
//           </button>
//         </div>

//         {success ? (
//           <div className="px-6 py-10 text-center">
//             <CheckCircle2 size={48} className="mx-auto text-green-500" />
//             <h3 className="mt-4 text-xl font-bold text-slate-900">
//               Service Submitted!
//             </h3>
//             <p className="mt-2 text-sm text-slate-500">
//               Your service is marked as pending approval.
//             </p>
//             <button
//               type="button"
//               onClick={onClose}
//               className="mt-6 rounded-xl bg-blue-700 px-7 py-3 font-semibold text-white hover:bg-blue-800"
//             >
//               Done
//             </button>
//           </div>
//         ) : (
//           <form onSubmit={handleSubmit} className="space-y-4 p-5">

//             {/* NAME AND CATEGORY */}
//             <div className="grid gap-3 sm:grid-cols-2">
//               <div>
//                 <label className="mb-1.5 block text-sm font-semibold text-slate-700">
//                   Service Name
//                 </label>
//                 <input
//                   required
//                   maxLength={80}
//                   value={name}
//                   onChange={(e) => setName(e.target.value)}
//                   placeholder="e.g. Dancing"
//                   className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="mb-1.5 block text-sm font-semibold text-slate-700">
//                   Category
//                 </label>
//                 <select
//                   required
//                   value={category}
//                   onChange={(e) => setCategory(e.target.value)}
//                   className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500"
//                 >
//                   <option value="">Choose category</option>
//                   {categories.map((item) => (
//                     <option key={item} value={item}>{item}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             {category === 'Other' && (
//               <input
//                 required
//                 value={newCategory}
//                 onChange={(e) => setNewCategory(e.target.value)}
//                 placeholder="Enter new category"
//                 className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
//               />
//             )}

//             {/* DESCRIPTION */}
//             <div>
//               <label className="mb-1.5 block text-sm font-semibold text-slate-700">
//                 Description
//               </label>
//               <textarea
//                 required
//                 minLength={10}
//                 maxLength={500}
//                 rows={2}
//                 value={description}
//                 onChange={(e) => setDescription(e.target.value)}
//                 placeholder="Describe your skills and service..."
//                 className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
//               />
//             </div>

//             {/* LOCATION */}
//             <div>
//               <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                 <MapPin size={16} className="text-blue-600" />
//                 Location
//               </label>
//               <input
//                 required
//                 value={location}
//                 onChange={(e) => setLocation(e.target.value)}
//                 placeholder="e.g. Kigali, Huye, Musanze..."
//                 className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500"
//               />
//             </div>

//             {/* IMAGE AND VIDEO */}
//             <div className="grid gap-3 sm:grid-cols-2">

//               <div>
//                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                   <Camera size={17} className="text-blue-600" />
//                   Service Photo
//                 </label>

//                 <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 p-3 text-center hover:bg-blue-100">
//                   {imagePreview ? (
//                     <img
//                       src={imagePreview}
//                       alt="Service preview"
//                       className="h-24 w-full rounded-lg object-cover"
//                     />
//                   ) : (
//                     <>
//                       <ImagePlus size={27} className="text-blue-600" />
//                       <span className="mt-2 text-xs font-semibold text-slate-700">
//                         Upload Photo
//                       </span>
//                       <span className="text-xs text-slate-500">
//                         Maximum 5MB
//                       </span>
//                     </>
//                   )}
//                   <input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => handleFile(e, 'image')}
//                     className="hidden"
//                   />
//                 </label>
//               </div>

//               <div>
//                 <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
//                   <Video size={17} className="text-blue-600" />
//                   Portfolio Video
//                 </label>

//                 <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-cyan-200 bg-cyan-50 p-3 text-center hover:bg-cyan-100">
//                   {videoPreview ? (
//                     <video
//                       src={videoPreview}
//                       controls
//                       playsInline
//                       className="h-24 w-full rounded-lg object-cover"
//                     />
//                   ) : (

//                     <>
//                       <Video size={27} className="text-cyan-700" />
//                       <span className="mt-2 text-xs font-semibold text-slate-700">
//                         Upload Video
//                       </span>
//                       <span className="text-xs text-slate-500">
//                         Maximum 50MB
//                       </span>
//                     </>
//                   )}
//                   <input
//                     type="file"
//                     accept="video/mp4,video/webm,video/quicktime"
//                     onChange={(e) => handleFile(e, 'video')}
//                     className="hidden"
//                   />
//                 </label>
//               </div>
//             </div>

//             <p className="text-xs leading-5 text-slate-500">
//               Photo and video are optional. Show people what you can do!
//               Your service will need approval before appearing publicly.
//             </p>

//             {/* BUTTONS */}
//             <div className="flex gap-3 border-t border-slate-100 pt-4">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
//               >
//                 Cancel
//               </button>

//               <button
//                 type="submit"
//                 className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-cyan-600 px-4 py-3 text-sm font-bold text-white transition hover:opacity-90"
//               >
//                 <Plus size={18} />
//                 Submit Service
//               </button>
//             </div>

//           </form>
//         )}
//       </div>
//     </div>
//   )
// }



import { useState } from 'react'
import {
  X,
  Plus,
  Camera,
  MapPin,
  ImagePlus,
  Video,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'

const categories = [
  'Technology',
  'Fashion',
  'Food',
  'Photography',
  'Design',
  'Repairs',
  'Education',
  'Beauty',
  'Other',
]

export default function AddService({ onClose, onSubmit }) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [image, setImage] = useState(null)
  const [video, setVideo] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [videoPreview, setVideoPreview] = useState('')
  const [success, setSuccess] = useState(false)

  function handleFile(event, type) {
    const file = event.target.files?.[0]
    if (!file) return

    if (type === 'image') {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image.')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('Image must be smaller than 5MB.')
        return
      }

      setImage(file)
      setImagePreview(URL.createObjectURL(file))
    }

    if (type === 'video') {
      if (!file.type.startsWith('video/')) {
        alert('Please select a video.')
        return
      }

      if (file.size > 50 * 1024 * 1024) {
        alert('Video must be smaller than 50MB.')
        return
      }

      setVideo(file)
      setVideoPreview(URL.createObjectURL(file))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const finalCategory =
      category === 'Other' ? newCategory.trim() : category

    if (!finalCategory) {
      alert('Please choose or enter a category.')
      return
    }

    onSubmit?.({
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category: finalCategory,
      description: description.trim(),
      location: location.trim(),
      image,
      video,
      status: 'pending',
    })

    setSuccess(true)
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#C9D2FC]/85 p-3">

      <div className="relative my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white bg-white shadow-xl">

        {/* HEADER */}
        <div className="sticky top-0 z-10 flex items-center justify-between bg-[#C9D2FC] px-5 py-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
              ImpanoLink
            </p>
            <h2 className="text-xl font-extrabold text-slate-900">
              Add Your Service
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-700 transition hover:bg-orange-100"
          >
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="px-6 py-8 text-center">
            <CheckCircle2 size={45} className="mx-auto text-green-500" />

            <h3 className="mt-3 text-xl font-bold text-slate-900">
              Service Submitted!
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Your service is marked as pending approval.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-lg bg-[#FF763E] px-6 py-2.5 font-bold text-black hover:bg-orange-400"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">

            {/* NAME */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Service Name *
              </label>
              <input
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dancing"
                className={inputClass}
              />
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Category *
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              >
                <option value="">Choose category</option>
                {categories.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            {category === 'Other' && (
              <div className="sm:col-span-2">
                <input
                  required
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Enter new category"
                  className={inputClass}
                />
              </div>
            )}

            {/* DESCRIPTION */}
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-semibold text-slate-700">
                Description *
              </label>
              <textarea
                required
                minLength={10}
                maxLength={500}
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your skills and service..."
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* LOCATION */}
            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <MapPin size={16} className="text-orange-500" />
                Location *
              </label>
              <input
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kigali, Huye, Musanze..."
                className={inputClass}
              />
            </div>

            {/* IMAGE AND VIDEO */}
            <div>
              <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Camera size={16} className="text-orange-500" />
                Service Photo
              </label>

              <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-orange-200 bg-orange-50 p-2 text-center hover:bg-orange-100">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Service preview"
                    className="h-20 w-full rounded-lg object-cover"
                  />
                ) : (
                  <>
                    <ImagePlus size={25} className="text-orange-500" />
                    <span className="mt-1 text-xs font-semibold text-slate-700">
                      Upload Photo
                    </span>
                    <span className="text-xs text-slate-500">Maximum 5MB</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFile(e, 'image')}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Video size={16} className="text-orange-500" />
                Portfolio Video
              </label>

              <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-orange-200 bg-orange-50 p-2 text-center hover:bg-orange-100">
                {videoPreview ? (
                  <video
                    src={videoPreview}
                    controls
                    playsInline
                    className="h-20 w-full rounded-lg object-cover"
                  />
                ) : (
                  <>
                    <Video size={25} className="text-orange-500" />
                    <span className="mt-1 text-xs font-semibold text-slate-700">
                      Upload Video
                    </span>
                    <span className="text-xs text-slate-500">Maximum 50MB</span>
                  </>
                )}
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleFile(e, 'video')}
                  className="hidden"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <p className="text-xs leading-5 text-slate-500">
                Photo and video are optional. Your service needs approval
                before appearing publicly.
              </p>

              <div className="mt-3 flex gap-3 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#FF763E] px-4 py-2.5 text-sm font-bold text-black transition hover:bg-orange-400"
                >
                  <Plus size={18} />
                  Submit Service
                </button>
              </div>
            </div>

          </form>
        )}
      </div>
    </div>
  )
}
