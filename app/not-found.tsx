
export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center px-4">
      <div className="flex justify-center mb-8">
        <img
          src="https://static.readdy.ai/image/78b629e0819c2fa5ead857f8021c8c90/1adafdb7843b00c775e8316f1c8c6985.png"
          alt="ImporteTech"
          className="h-12 w-auto object-contain"
        />
      </div>
      <h1 className="text-5xl md:text-5xl font-semibold text-gray-800">404</h1>
      <h1 className="text-2xl md:text-3xl font-semibold mt-6">Página não encontrada</h1>
      <p className="mt-4 text-xl md:text-2xl text-gray-500">A página que você está procurando não existe</p>
    </div>
  );
}
