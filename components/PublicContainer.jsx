export default function PublicContainer({ children, className = "" }) {
  return (
    <section
      className={`mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10 ${className}`}
    >
      {children}
    </section>
  );
}