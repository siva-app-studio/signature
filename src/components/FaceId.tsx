import { useStore } from "../store";
import { Icon } from "./Icon";

/** The Face ID capsule at the top of the screen. The system draws this in a real build. */
export function FaceId() {
  const { face } = useStore();
  return (
    <div className="face" role="status">
      {face !== "idle" && (
        <div className={`face-in ${face}`}>
          <Icon name={face === "passed" ? "approved" : "face"} size={36} weight={1.9} className={face === "passed" ? "draw" : "scan"} />
          <span>{face === "passed" ? "Confirmed" : "Face ID"}</span>
        </div>
      )}
    </div>
  );
}
