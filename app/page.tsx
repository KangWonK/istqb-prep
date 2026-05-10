import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#005B99] flex flex-col items-center justify-center px-4 text-white text-center">
      <h1 className="text-4xl font-bold mb-3">ISTQB Test Manager</h1>
      <p className="text-blue-200 text-lg mb-8 max-w-md">
        Website luyện thi chứng chỉ ISTQB Test Manager với câu hỏi từ 5 đề thực hành
      </p>
      <Link
        href="/mock-exam"
        className="bg-white text-[#005B99] font-semibold px-8 py-4 rounded-xl text-lg hover:bg-blue-50 transition-colors shadow-lg"
      >
        Bắt đầu luyện thi →
      </Link>
    </div>
  );
}
