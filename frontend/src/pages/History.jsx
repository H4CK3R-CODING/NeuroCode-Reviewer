import { useState, useEffect } from "react";
import { fetchHistory } from "../api/ai.api";
import useAuth from "../hooks/useAuth";
import HistoryCard from "../components/HistoryCard";

export default function History() {
  const { token } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await fetchHistory(token);

        setReviews(data);
      } catch (err) {
        setError(
          "Failed to load history. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [token]);

  return (
    <div
      className="
        max-w-[900px]
        mx-auto
        px-6 py-8
        min-h-[calc(100vh-60px)]

        max-[600px]:px-4
        max-[600px]:py-5
      "
    >
      <div className="mb-8">
        
        <h1
          className="
            text-[1.8rem]
            font-bold
            text-[var(--text-primary)]
            mb-1.5

            max-[600px]:text-[1.4rem]
          "
        >
          Review History
        </h1>

        <p
          className="
            text-[0.9rem]
            text-[var(--text-tertiary)]
            m-0
          "
        >
          All your past AI code reviews
        </p>
      </div>

      <div>
        {/* Loading */}
        {loading && (
          <div
            className="
              flex items-center justify-center
              gap-3
              text-[var(--text-secondary)]
              text-[0.9rem]
              py-12
            "
          >
            <div
              className="
                w-[22px] h-[22px]
                border-2
                border-[rgba(108,92,231,0.2)]
                border-t-[var(--accent-primary)]
                rounded-full
                animate-spin
              "
            />

            <span>Loading your reviews…</span>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div
            className="
              bg-[rgba(223,71,89,0.08)]
              border border-[rgba(223,71,89,0.2)]
              text-[#f08090]
              rounded-[10px]
              px-5 py-4
              text-[0.875rem]
            "
          >
            ⚠️ {error}
          </div>
        )}

        {/* Empty State */}
        {!loading &&
          !error &&
          reviews.length === 0 && (
            <div
              className="
                flex flex-col
                items-center justify-center
                text-center
                py-20
                gap-3
                text-[var(--text-tertiary)]
              "
            >
              <div className="text-5xl">
                📭
              </div>

              <h3
                className="
                  text-[1.2rem]
                  text-[var(--text-secondary)]
                  font-semibold
                  m-0
                "
              >
                No reviews yet
              </h3>

              <p className="text-[0.875rem] m-0">
                Head to the editor and run
                your first code review!
              </p>
            </div>
          )}

        {/* History List */}
        {!loading &&
          !error &&
          reviews.length > 0 && (
            <>
              <p
                className="
                  text-[0.82rem]
                  text-[var(--text-tertiary)]
                  mb-4
                  mt-0
                "
              >
                {reviews.length} review
                {reviews.length !== 1
                  ? "s"
                  : ""}
              </p>

              <div className="flex flex-col gap-4">
                {reviews.map((review) => (
                  <HistoryCard
                    key={review._id}
                    review={review}
                  />
                ))}
              </div>
            </>
          )}
      </div>
    </div>
  );
}