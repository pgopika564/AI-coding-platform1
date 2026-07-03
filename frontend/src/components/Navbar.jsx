function Navbar() {
  return (
    <nav className="flex justify-between items-center p-6">
      <h2 className="text-2xl font-bold text-white">
        🚀 AI Coding Platform
      </h2>

      <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg">
        Login
      </button>
    </nav>
  );
}

export default Navbar;