import { useEffect, useState } from "react";
import { createInquiryDraft } from "../../api/space";
import useToast from "../../hooks/useToast";
import type {
  BudgetEstimate,
  InquiryDraft,
  RealEstateAgent,
} from "../../types/space";
import type { SurveyAnswers } from "../../types/survey";
import { buildInquiryTags, toSmsLink } from "../../utils/space";
import BottomSheet from "../BottomSheet";
import Button from "../Button";
import Tag from "../Tag";
import DropdownCompact from "../form/DropdownCompact";
import styles from "./InquirySheet.module.css";

const MESSAGE_MAX_LENGTH = 300;
const SOURCE_LABELS: Record<InquiryDraft["source"], string> = {
  ai: "AI 작성",
  template: "기본 문장",
};

interface InquirySheetProps {
  open: boolean;
  onClose: () => void;
  alleyId: string;
  alleyName: string;
  answers: SurveyAnswers;
  estimate: BudgetEstimate | null;
  agents: RealEstateAgent[];
}

function InquirySheet({
  open,
  onClose,
  alleyId,
  alleyName,
  answers,
  estimate,
  agents,
}: InquirySheetProps) {
  const showToast = useToast();
  const [attempt, setAttempt] = useState(0);
  const [generatedAttempt, setGeneratedAttempt] = useState<number | null>(null);
  const [source, setSource] = useState<InquiryDraft["source"]>("ai");
  const [message, setMessage] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const isGenerating = open && generatedAttempt !== attempt;
  const agent =
    agents.find((item) => item.id === selectedAgentId) ?? agents[0] ?? null;

  useEffect(() => {
    if (!open || generatedAttempt === attempt || !answers.category) return;
    let ignore = false;

    createInquiryDraft(alleyId, answers.category, answers.budget, attempt)
      .then((draft) => {
        if (ignore) return;
        setMessage(draft.message);
        setSource(draft.source);
      })
      .catch(() => {
        if (!ignore) {
          showToast({ message: "메시지를 만들지 못했어요", type: "error" });
        }
      })
      .finally(() => {
        if (!ignore) setGeneratedAttempt(attempt);
      });

    return () => {
      ignore = true;
    };
  }, [
    open,
    attempt,
    generatedAttempt,
    alleyId,
    alleyName,
    answers,
    estimate,
    showToast,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      showToast("메시지를 복사했어요");
    } catch {
      showToast({ message: "복사하지 못했어요", type: "error" });
    }
  };

  const handleSendSms = () => {
    window.location.href = toSmsLink(agent?.phone ?? null, message);
  };

  return (
    <BottomSheet open={open} title="문의 메시지" onClose={onClose}>
      <p className={styles.subtitle}>
        내 조건으로 만들었어요. 고쳐서 보내도 돼요.
      </p>

      <ul className={styles.tags} aria-label="문의 조건">
        {buildInquiryTags(answers, estimate).map((tag) => (
          <li key={tag}>
            <Tag>{tag}</Tag>
          </li>
        ))}
      </ul>

      <div className={styles.messageBox}>
        <textarea
          className={styles.message}
          aria-label="문의 메시지"
          value={isGenerating ? "" : message}
          placeholder={isGenerating ? "메시지를 만드는 중이에요" : undefined}
          maxLength={MESSAGE_MAX_LENGTH}
          disabled={isGenerating}
          onChange={(event) => setMessage(event.target.value)}
        />
        <div className={styles.meta}>
          <button
            type="button"
            className={styles.regenerate}
            disabled={isGenerating}
            onClick={() => setAttempt((count) => count + 1)}
          >
            {SOURCE_LABELS[source]} · 다시 만들기 ↻
          </button>
          <span className={`font-display ${styles.count}`}>
            {message.length} / {MESSAGE_MAX_LENGTH}
          </span>
        </div>
      </div>

      {agent && (
        <div className={styles.recipient}>
          <span className={styles.recipientLabel}>받는 곳</span>
          <DropdownCompact
            label="받는 곳"
            value={agent.id}
            options={agents.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
            onChange={setSelectedAgentId}
          />
        </div>
      )}

      <div className={styles.actions}>
        <Button
          variant="secondary"
          className={styles.copy}
          disabled={isGenerating || !message}
          onClick={handleCopy}
        >
          복사
        </Button>
        <Button
          arrow
          disabled={isGenerating || !message}
          onClick={handleSendSms}
        >
          문자로 보내기
        </Button>
      </div>
    </BottomSheet>
  );
}

export default InquirySheet;
