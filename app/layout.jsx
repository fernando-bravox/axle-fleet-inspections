import "./style.css";
export const metadata = { title: "Axle · Fleet inspections" };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
