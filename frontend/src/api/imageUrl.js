// "/uploads/123.png" -> "http://localhost:3000/uploads/123.png"
const imageUrl = (path) => new URL(path, import.meta.env.VITE_API_URL).href;

export default imageUrl;