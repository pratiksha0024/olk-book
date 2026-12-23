export type Book = {
  bookId?: string; // unique id from MongoDB, e.g. OAK-0001
  slug: string;
  title: string;
  image: string;
  price: number | null;
  oldPrice: number | null;
  description: string;
  shortDescription?: string;
  language: string;
  categories: string[];
  number: number | null;
  notFound?: boolean;
  onSale?: boolean;
  totalSales?: number;
};

export const CATEGORIES: string[] = [
  "१. मराठी ईपुस्तके : भक्ति मार्ग प्रदीप, गुरुचरित्र, श्रीपाद श्रीवल्लभ, लीला वैभव",
  "२. मराठी : शशिकांत ओक यांचे सरमिसळ लेखन",
  "३. नाडी ग्रंथ मराठी ई पुस्तके, प्रेझेंटेशन",
  "४. Naadi - English,हिन्दी, गुजराती, तमिळ नाड़ी ग्रंथ भविष्य ई पुस्तके",
  "५. ऑटोरायटिंग , स्व लेखन , गूढ विद्या , OCCULT ARTS",
  "६. बोध अंधश्रद्धेचा",
  "७. English - The Battle of Haldi Ghati and other Battles",
  "८. मराठी-हिन्दी - हल्दीघाटी तथा अन्य लड़ाईयां",
  "९. ताजमहाल वास्तूवर नवा प्रकाश",
  "१०. शिवाजी महाराजांच्या लढाया",
  "११. पेशवेकालीन लढाया",
  "१२. मराठी : हवाईदलातील माझे दिवस - आठवणी आणि किस्से",
  "१३. My Days In The Air Force",
  "१४. प्राचार्य गळतगे - डार्विनवादी सिद्धांत आणि पुनर्जन्म संबंध लेखमाला",
  "१५ विज्ञान आणि बुद्धिवाद प्राचार्य अद्वयानंद गळतगेंच्या पुस्तकातील प्रकरणे",
  "१६. अंनिसवाल्यांचा खरा चेहरा",
];

import { api } from "@/lib/api";

// The catalog now lives in MongoDB. It is loaded once when the site opens (see main.tsx),
// and these arrays are filled in place so every page can keep importing them as before.
export const books: Book[] = [];
export const languages: string[] = [];

export async function loadBooks() {
  const { books: list } = await api<{ books: Book[] }>("/books");
  books.splice(0, books.length, ...list.map((b) => ({ ...b, title: b.title || "Untitled" })));
  languages.splice(0, languages.length, ...Array.from(new Set(books.map((b) => b.language).filter(Boolean))).sort());
}

const safeDecode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
const safeEncode = (s: string) => { try { return encodeURI(s).toLowerCase(); } catch { return s; } };
export const getBook = (slug: string) => {
  const dec = safeDecode(slug).toLowerCase();
  return books.find((b) => {
    const bs = b.slug.toLowerCase();
    return bs === slug || bs === dec || safeDecode(bs) === dec || safeEncode(bs) === slug.toLowerCase();
  });
};


export const formatPrice = (n: number | null) =>
  n == null ? "—" : `₹${n.toFixed(0)}`;

export const cleanTitle = (t: string) => t.replace(/^\(E Book \d+\)\s*/i, "").trim();
