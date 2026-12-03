import { ChevronDown } from "lucide-react";
import { defaultFaqItems } from "@/lib/default-data";

export interface FaqViewItem {
  id?: number;
  question: string;
  answer: string;
}

export function FAQ({ items = defaultFaqItems }: { items?: readonly FaqViewItem[] }) {
  return (
    <div className="faq-list">
      {items.map((item, index) => (
        <details className="faq-item" key={item.id ?? item.question} open={index === 0}>
          <summary>
            <span className="faq-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="faq-question">{item.question}</span>
            <span className="faq-toggle" aria-hidden="true">
              <ChevronDown className="faq-chevron" size={18} />
            </span>
          </summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
