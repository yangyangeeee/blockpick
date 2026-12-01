import Button from "./Button";
import EmptyPanel from "./EmptyPanel";

const DEFAULT_DESCRIPTION =
  "연결이 끊겨서 골목 정보를 불러오지 못했어요.\n잠시 후 다시 시도해 주세요";

interface NetworkErrorProps {
  description?: string;
  onRetry: () => void;
}

function NetworkError({
  description = DEFAULT_DESCRIPTION,
  onRetry,
}: NetworkErrorProps) {
  return (
    <>
      <EmptyPanel
        role="alert"
        tone="danger"
        eyebrow="OFFLINE"
        title="인터넷 연결을 확인해 주세요"
        description={description}
      />
      <Button arrow onClick={onRetry}>
        다시 시도
      </Button>
    </>
  );
}

export default NetworkError;
