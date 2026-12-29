import { useEffect, useMemo, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useWebSocket } from "@/apis/websocket/WebSocketProvider";
import { EventType, type EventWrapper } from "@/apis/websocket/EventWrapper";
import { useWorkspaces } from "@/apis/hooks/useWorkspaces";
import { useCurrentUser } from "@/apis/hooks/useCurrentUser";

const USER_WORKSPACES_QUERY_KEY = ["user-workspaces"] as const;

export const useWorkspacesSubscription = () => {
  const queryClient = useQueryClient();
  const ws = useWebSocket();
  const { data: memberships = [] } = useWorkspaces();
  const { data: currentUser } = useCurrentUser();
  const userEmail = currentUser?.email;

  const membersUpdateTopics = useMemo(
    () => memberships.map((m) => `/topic/workspace/${m.workspaceId}/members/update`),
    [memberships],
  );

  const callbackRef = useRef((event: EventWrapper<unknown>) => {
    switch (event.eventType) {
      case EventType.MEMBERSHIP_UPDATED:
      case EventType.WORKSPACE_LEFT: {
        queryClient.invalidateQueries({ queryKey: USER_WORKSPACES_QUERY_KEY });
        break;
      }
      default:
        console.warn("⚠️ Evento desconocido:", event.eventType);
    }
  });

  useEffect(() => {
    if (!ws?.isConnected || !userEmail) return;

    const callback = callbackRef.current;

    const topics = [`/topic/membership/${userEmail}/remove`, ...membersUpdateTopics];

    topics.forEach((t) => ws.subscribe(t, callback));
    return () => topics.forEach((t) => ws.unsubscribe(t, callback));
  }, [ws, ws?.isConnected, userEmail, membersUpdateTopics]);

  return null;
};
