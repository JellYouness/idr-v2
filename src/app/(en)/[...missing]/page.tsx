import { notFound } from "next/navigation";

/** Any other address: shows this language's "not found" page. */
export default function Missing() {
  notFound();
}
