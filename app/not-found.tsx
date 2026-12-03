import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";

export default function NotFound() {
  return (
    <PageHeader
      scene="404"
      label="Scene missing"
      surface="black"
      lines={[
        <>This frame</>,
        <>
          ended up on the <em className="t-serif">cutting-room floor.</em>
        </>,
      ]}
      lead="The page you were looking for doesn't exist — or hasn't been shot yet."
    >
      <p style={{ marginTop: "2rem" }}>
        <Link href="/" className="btn">
          Back to the beginning <span className="btn-arrow" aria-hidden="true">→</span>
        </Link>
      </p>
    </PageHeader>
  );
}
