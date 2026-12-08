import { useEffect, useRef, useState } from "react";
import { ZegoUIKitPrebuilt } from "@zegocloud/zego-uikit-prebuilt";
import { Copy, Check, X } from "react-feather";
import useLocale from "../../../Components/hooks/useLocale";
import { buildMeetingRoomId, buildMeetingShareUrl } from "./zegoRoomHelpers";

export { buildMeetingRoomId, buildMeetingShareUrl };

export default function OnlineMeetingRoom({
  courseId,
  sessionId,
  sessionTitle,
  userId,
  userName,
  onClose,
}) {
  const { t, direction } = useLocale();
  const containerRef = useRef(null);
  const zpRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const appId = Number(import.meta.env.VITE_ZEGO_APP_ID);
  const serverSecret = import.meta.env.VITE_ZEGO_SERVER_SECRET;
  const roomID = buildMeetingRoomId(courseId, sessionId);
  const shareUrl = buildMeetingShareUrl(courseId, sessionId);

  const safeUserId = String(userId || `user_${Date.now()}`);
  const safeUserName = String(userName || t("کاربر هگزورا"));

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !appId || !serverSecret) return;

    const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
      appId,
      serverSecret,
      roomID,
      safeUserId,
      safeUserName,
    );

    const zp = ZegoUIKitPrebuilt.create(kitToken);
    zpRef.current = zp;

    zp.joinRoom({
      container,
      turnOnMicrophoneWhenJoining: true,
      turnOnCameraWhenJoining: true,
      showMyCameraToggleButton: true,
      showMyMicrophoneToggleButton: true,
      showAudioVideoSettingsButton: true,
      showScreenSharingButton: true,
      showTextChat: true,
      showUserList: true,
      maxUsers: 50,
      layout: "Auto",
      showLayoutButton: true,
      scenario: {
        mode: ZegoUIKitPrebuilt.VideoConference,
      },
      onLeaveRoom: () => {
        onClose?.();
      },
    });

    return () => {
      try {
        zpRef.current?.destroy?.();
      } catch {}
      zpRef.current = null;
    };
  }, [appId, serverSecret, roomID, safeUserId, safeUserName, onClose]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (!appId || !serverSecret) {
    return (
      <div
        dir={direction}
        className="rounded-2xl border border-danger/30 bg-danger/10 p-5 text-sm text-danger"
      >
        {t(
          "تنظیمات VITE_ZEGO_APP_ID یا VITE_ZEGO_SERVER_SECRET در فایل .env یافت نشد.",
        )}
      </div>
    );
  }

  return (
    <div
      dir={direction}
      className="space-y-3 rounded-2xl border border-border bg-bg-main p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bg-field px-4 py-3">
        <div>
          <p className="text-xs text-text-muted">
            {t("اتاق کلاس آنلاین فعال")}
          </p>
          <h3 className="text-sm font-bold text-text-dark">
            {sessionTitle || t("جلسه آنلاین")} —{" "}
            <span className="font-mono text-xs text-text-muted">{roomID}</span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-bg-main px-3 py-2 text-xs font-medium text-text-dark transition-colors hover:bg-primary hover:text-white"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? t("لینک کپی شد") : t("کپی لینک جلسه")}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs font-medium text-danger transition-colors hover:bg-danger hover:text-white"
          >
            <X size={14} />
            <span>{t("خروج از کلاس")}</span>
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="h-[620px] w-full overflow-hidden rounded-xl border border-border bg-black"
      />
    </div>
  );
}
