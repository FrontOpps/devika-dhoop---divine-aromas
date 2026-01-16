
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  ingredients: string[];
  tag: string;
}

export interface RecommendedScent {
  scentName: string;
  benefit: string;
  reasoning: string;
  suggestedProduct: string;
}
