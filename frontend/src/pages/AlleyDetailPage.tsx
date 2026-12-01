import { useParams } from "react-router";
import ComingSoon from "../components/ComingSoon";
import TopBarBack from "../components/layout/TopBarBack";

function AlleyDetailPage() {
  const { alleyId } = useParams();

  return (
    <>
      <TopBarBack right="SAVE" />
      <ComingSoon title={`골목 상세 #${alleyId}`} />
    </>
  );
}

export default AlleyDetailPage;
