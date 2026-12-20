import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Info,
  MessageSquarePlus,
  Quote,
  Star,
  User,
} from 'lucide-react';
import {
  INPUT_STYLE_TOKENS,
  INTERACTION_TRANSITIONS,
} from '../../utils/designSystem.js';
import { getFieldBorderClass } from '../../utils/uiHelpers.js';
import Container from '../common/Container.jsx';
import Input from '../common/Input.jsx';
import Modal from '../common/Modal.jsx';
import PrimaryButton from '../common/PrimaryButton.jsx';
import SecondaryButton from '../common/SecondaryButton.jsx';
import SectionHeading from '../common/SectionHeading.jsx';
import Select from '../common/Select.jsx';
import ToastNotification from '../common/ToastNotification.jsx';

const ILLUSTRATIVE_REVIEW_PREVIEWS = [
  {
    _id: 'preview-review-1',
    customerName: 'Illustrative Review Preview 1',
    rating: 5,
    message:
      'Sample testimonial layout highlighting freshly prepared sweets and thoughtful packaging for festive family gifting in Chunar.',
    dateLabel: 'Sample Review • Pending Owner Approval',
    isPlaceholder: true,
  },
  {
    _id: 'preview-review-2',
    customerName: 'Illustrative Review Preview 2',
    rating: 5,
    message:
      'Sample testimonial layout showcasing weight options (250g, 500g, 1kg) and convenient zero-fee Store Pickup near Chunar Tehsil.',
    dateLabel: 'Sample Review • Pending Owner Approval',
    isPlaceholder: true,
  },
  {
    _id: 'preview-review-3',
    customerName: 'Illustrative Review Preview 3',
    rating: 5,
    message:
      'Sample testimonial layout representing wedding boxes and doorstep Home Delivery across serviceable Chunar neighbourhoods.',
    dateLabel: 'Sample Review • Pending Owner Approval',
    isPlaceholder: true,
  },
];

const RATING_OPTIONS = [
  { value: '5', label: '5 Stars — Excellent' },
  { value: '4', label: '4 Stars — Very Good' },
  { value: '3', label: '3 Stars — Good' },
  { value: '2', label: '2 Stars — Fair' },
  { value: '1', label: '1 Star — Needs Improvement' },
];

function formatReviewDate(review) {
  if (review?.dateLabel) {
    return review.dateLabel;
  }
  const rawDate = review?.createdAt || review?.date;
  if (!rawDate) {
    return 'Verified Customer';
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return String(rawDate);
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function StarRatingRow({ rating = 5 }) {
  const safeRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  return (
    <div
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const isFilled = starIndex <= safeRating;
        return (
          <Star
            key={starIndex}
            className={`h-4 w-4 ${
              isFilled
                ? 'fill-amber-glow text-walnut-brown/45'
                : 'fill-warm-cream text-walnut-brown/25'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

/**
 * "What Our Customers Say" testimonials section for the Ramesh Sweet Shop Homepage (Sub-phase 05.8).
 * Accepts optional { reviews, onSubmitReview } for Phase 16 live review integration and renders
 * transparently labeled illustrative previews + interactive feedback modal beforehand.
 */
export function CustomerReviewsSection({
  reviews,
  onSubmitReview,
  className = '',
}) {
  const prefersReducedMotion = useReducedMotion();
  const feedbackFormId = useId();
  const messageFieldId = useId();
  const toastTimerRef = useRef(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState('5');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const resolvedReviews =
    Array.isArray(reviews) && reviews.length > 0
      ? reviews
      : ILLUSTRATIVE_REVIEW_PREVIEWS;
  const isShowingPreviews = resolvedReviews.some((item) => item?.isPlaceholder);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = ({ type, title, text }) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    const toastId = Date.now();
    setToast({
      id: toastId,
      type,
      title,
      message: text,
    });

    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 3600);
  };

  const resetModalForm = () => {
    setCustomerName('');
    setRating('5');
    setMessage('');
    setErrors({});
  };

  const closeFeedbackModal = () => {
    setIsModalOpen(false);
    resetModalForm();
  };

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = customerName.trim();
    const trimmedMessage = message.trim();
    const nextErrors = {};

    if (trimmedName.length < 2) {
      nextErrors.customerName = 'Please enter your name (at least 2 characters).';
    }
    if (trimmedMessage.length < 10) {
      nextErrors.message =
        'Please share at least 10 characters about your experience.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      if (typeof onSubmitReview === 'function') {
        await onSubmitReview({
          customerName: trimmedName,
          rating: Number(rating) || 5,
          comment: trimmedMessage,
        });
      }

      closeFeedbackModal();
      showToast({
        type: 'success',
        title: 'Feedback Submitted',
        text: 'Thank you! Your review has been recorded for moderation.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Submission Failed',
        text:
          err?.message || 'Unable to submit your review right now. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const initialCardState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 16 };

  return (
    <section
      aria-label="What Our Customers Say"
      className={`border-b border-walnut-brown/10 bg-pure-white py-14 sm:py-20 ${className}`.trim()}
    >
      <Container>
        <SectionHeading
          eyebrow="Customer Experiences • Chunar, Mirzapur"
          title="What Our Customers Say"
          subtitle="Heartfelt words from families and sweet lovers who celebrate their special moments with Ramesh Sweet Shop."
          align="center"
        />

        {/* Placeholder Transparency Note */}
        {isShowingPreviews && (
          <div className="mx-auto mt-5 flex max-w-2xl items-center justify-center gap-2 rounded-xl border border-sage-green/35 bg-sage-surface/40 px-4 py-2.5 text-center text-xs font-medium text-walnut-brown/85">
            <Info
              className="h-4 w-4 shrink-0 text-sage-green"
              aria-hidden="true"
            />
            <span>
              Sample testimonial layout shown during development — verified
              customer reviews will be published upon owner confirmation.
            </span>
          </div>
        )}

        {/* 3-Column Reviews Grid */}
        <div className="mt-9 grid grid-cols-1 gap-6 md:mt-11 md:grid-cols-3">
          {resolvedReviews.map((review, index) => {
            const displayName =
              review.customerName || review.author || 'Customer';
            const displayMessage = review.message || review.comment || '';
            const displayDate = formatReviewDate(review);

            return (
              <motion.article
                key={review._id || displayName || index}
                initial={initialCardState}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.45,
                  delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.24),
                  ease: 'easeOut',
                }}
                className="flex h-full flex-col rounded-2xl border border-walnut-brown/15 bg-pure-white p-6 shadow-[0_6px_22px_-8px_rgba(47,59,36,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sage-green/50 hover:shadow-[0_14px_28px_-10px_rgba(47,59,36,0.14)]"
              >
                {/* Top: Stars + Quote Icon */}
                <div className="flex items-center justify-between gap-2">
                  <StarRatingRow rating={review.rating} />
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sage-surface/45 text-walnut-brown">
                    <Quote className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                {/* Review Message */}
                <blockquote className="body-default mt-4 flex-1 text-sm leading-relaxed text-walnut-brown/85">
                  &ldquo;{displayMessage}&rdquo;
                </blockquote>

                {/* Customer Name & Review Date */}
                <footer className="mt-5 flex items-center gap-3 border-t border-walnut-brown/10 pt-4">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sage-green/40 bg-sage-green-tint text-walnut-brown">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-walnut-brown sm:text-base">
                      {displayName}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-walnut-brown/65">
                      <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{displayDate}</span>
                    </p>
                  </div>
                </footer>
              </motion.article>
            );
          })}
        </div>

        {/* Share Your Feedback CTA */}
        <div className="mt-10 flex justify-center sm:mt-12">
          <SecondaryButton
            variant="outline"
            size="lg"
            onClick={() => setIsModalOpen(true)}
            leftIcon={
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            }
          >
            Share Your Feedback
          </SecondaryButton>
        </div>
      </Container>

      {/* Interactive Feedback Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeFeedbackModal}
        title="Share Your Feedback"
        subtitle="Tell us about your sweets or service experience. Submitted reviews appear after owner moderation."
        size="md"
        footer={
          <>
            <SecondaryButton
              variant="outline"
              size="md"
              onClick={closeFeedbackModal}
              disabled={isSubmitting}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton
              type="submit"
              form={feedbackFormId}
              variant="amber"
              size="md"
              isLoading={isSubmitting}
            >
              Submit Review
            </PrimaryButton>
          </>
        }
      >
        <form
          id={feedbackFormId}
          onSubmit={handleFeedbackSubmit}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Your Name"
            name="customerName"
            value={customerName}
            onChange={(event) => {
              setCustomerName(event.target.value);
              if (errors.customerName) {
                setErrors((prev) => ({ ...prev, customerName: '' }));
              }
            }}
            placeholder="Enter your full name"
            error={errors.customerName}
            required
          />

          <Select
            label="Rating"
            name="rating"
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            options={RATING_OPTIONS}
            required
          />

          <div>
            <label
              htmlFor={messageFieldId}
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-walnut-brown"
            >
              Review Message
              <span className="ml-1 text-orange-red" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id={messageFieldId}
              name="message"
              rows={4}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (errors.message) {
                  setErrors((prev) => ({ ...prev, message: '' }));
                }
              }}
              placeholder="Share what you liked about our sweets, packaging, pickup, or delivery..."
              aria-invalid={Boolean(errors.message)}
              className={`w-full px-3.5 py-2.5 text-sm ${INPUT_STYLE_TOKENS.radius} ${INPUT_STYLE_TOKENS.surface} ${INTERACTION_TRANSITIONS.control} ${INPUT_STYLE_TOKENS.disabled} ${getFieldBorderClass(
                Boolean(errors.message)
              )}`.trim()}
              required
            />
            {errors.message ? (
              <p className="mt-1.5 text-xs font-medium text-orange-red">
                {errors.message}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-walnut-brown/70">
                Verified reviews are moderated before appearing on the storefront.
              </p>
            )}
          </div>
        </form>
      </Modal>

      {/* Submission Toast Notification */}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm">
        <AnimatePresence>
          {toast && (
            <div className="pointer-events-auto">
              <ToastNotification
                key={toast.id}
                id={toast.id}
                type={toast.type}
                title={toast.title}
                message={toast.message}
                onClose={() => setToast(null)}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default CustomerReviewsSection;
