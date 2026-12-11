import { NavegacionMovil, Sidebar } from "@/components/navegacion";

export default function LayoutPanel({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <NavegacionMovil />
        <main className="mx-auto max-w-[1280px] p-4 pb-24 md:p-8">{children}</main>
      </div>
    </div>
  );
}
