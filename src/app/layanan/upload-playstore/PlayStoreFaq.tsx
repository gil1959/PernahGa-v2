"use client";

import { useState } from "react";
import { IconChevronDown } from "@/components/Icons";

type FaqItem = {
  q: string;
  a: string;
};

export default function PlayStoreFaq({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-b border-carbon divide-y divide-carbon/20">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q} className="py-5">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              aria-controls={`ps-faq-${idx}`}
              className="w-full flex items-center justify-between text-left gap-4 py-1 cursor-pointer"
            >
              <span className="font-label-lg text-label-lg text-carbon">{item.q}</span>
              <IconChevronDown
                className={`w-5 h-5 text-carbon shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div
                id={`ps-faq-${idx}`}
                className="pt-3 pr-8 text-on-surface-variant font-body-md text-body-md max-w-[68ch]"
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
