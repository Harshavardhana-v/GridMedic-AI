
import json
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class KnowledgeRetriever:
    def __init__(self):
        data_path = (
            Path(__file__).resolve().parents[1]
            / "data"
            / "knowledge_base.json"
        )

        with open(data_path, "r", encoding="utf-8") as file:
            self.documents = json.load(file)

        self.vectorizer = TfidfVectorizer(
            stop_words="english",
            ngram_range=(1, 2)
        )

        self.document_texts = [
            " ".join([
                doc["fault"],
                doc["title"],
                doc["description"],
                " ".join(doc["symptoms"])
            ])
            for doc in self.documents
        ]

        self.document_vectors = self.vectorizer.fit_transform(
            self.document_texts
        )

    def retrieve(self, query, top_k=2):
        query_vector = self.vectorizer.transform([query])

        similarities = cosine_similarity(
            query_vector,
            self.document_vectors
        )[0]

        ranked_indices = similarities.argsort()[::-1][:top_k]

        results = []

        for index in ranked_indices:
            if similarities[index] <= 0:
                continue

            document = self.documents[index]

            results.append({
                "id": document["id"],
                "fault": document["fault"],
                "title": document["title"],
                "description": document["description"],
                "checks": document["checks"],
                "safety": document["safety"],
                "similarity": round(float(similarities[index]), 3)
            })

        return results


if __name__ == "__main__":
    retriever = KnowledgeRetriever()

    query = "Connector temperature is rising and overheating detected"

    results = retriever.retrieve(query)

    for result in results:
        print("\nRetrieved:", result["title"])
        print("Similarity:", result["similarity"])
        print("Checks:", result["checks"])
