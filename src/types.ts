export interface NewsItem {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  category: string;
}

export interface NewsAnalysis {
  rating: string;
  analysis: string;
  advice: string;
}

export interface MarketOutlook {
  sentiment: number;
  sentimentLabel: string;
  luckySector: string;
  wisdom: string;
  cryptoTip: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "guru";
  text: string;
  timestamp: string;
}

export interface NotebookEntry {
  id: string;
  newsTitle: string;
  newsPubDate: string;
  newsDescription: string;
  rating: string;
  analysis: string;
  advice: string;
  savedAt: string;
}
