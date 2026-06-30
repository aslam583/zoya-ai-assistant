import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { submitFeedback } from "../services/feedbackService";
import { auth } from "../lib/firebase";

interface FeedbackProps {
  messageId: string;
  responseText: string;
  persona: string;
}

export const FeedbackComponent: React.FC<FeedbackProps> = ({ messageId, responseText, persona }) => {
  const [rating, setRating] = useState<'up' | 'down' | null>(null);
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRating = async (r: 'up' | 'down') => {
    if (!auth.currentUser) {
      setError("Please sign in to provide feedback.");
      return;
    }
    setRating(r);
    setShowComment(true);
  };

  const handleSubmit = async () => {
    if (!rating) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await submitFeedback({
        rating,
        comment: comment.trim() || undefined,
        messageId,
        aiResponseText: responseText,
        persona
      });
      setSubmitted(true);
      setTimeout(() => {
        setShowComment(false);
      }, 2000);
    } catch (err: any) {
      setError("Failed to submit. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className="flex items-center gap-2 mt-2 px-2 text-[10px] text-green-400 font-bold uppercase tracking-widest"
      >
        <CheckCircle2 size={12} />
        Feedback Received
      </motion.div>
    );
  }

  return (
    <div className="mt-2 space-y-3">
      <div className="flex items-center gap-3 px-1">
        <button 
          onClick={() => handleRating('up')}
          className={`p-1.5 rounded-lg transition-all ${rating === 'up' ? 'bg-green-500/20 text-green-400' : 'text-white/20 hover:text-white/40 hover:bg-white/5'}`}
          title="Helpful"
        >
          <ThumbsUp size={14} />
        </button>
        <button 
          onClick={() => handleRating('down')}
          className={`p-1.5 rounded-lg transition-all ${rating === 'down' ? 'bg-red-500/20 text-red-400' : 'text-white/20 hover:text-white/40 hover:bg-white/5'}`}
          title="Not Helpful"
        >
          <ThumbsDown size={14} />
        </button>
        {error && <span className="text-[9px] text-red-400/70 font-medium italic">{error}</span>}
      </div>

      <AnimatePresence>
        {showComment && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3 shadow-2xl">
              <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/40 mb-1">
                <MessageSquare size={10} />
                Add Details (Optional)
              </div>
              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What could be improved?"
                className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-xs text-white/80 focus:outline-none focus:border-cyan-500/30 transition-all min-h-[60px] resize-none placeholder:text-white/10"
              />
              <button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 border border-cyan-500/10"
              >
                {isSubmitting ? "Syncing..." : (
                  <>
                    Submit Feedback
                    <Send size={10} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
