"use client";

import type { UseChatHelpers } from "@ai-sdk/react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { usePathname } from "next/navigation";
import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import useSWR, { useSWRConfig } from "swr";
import { unstable_serialize } from "swr/infinite";
import { useDataStream } from "@/components/chat/data-stream-provider";
import { getChatHistoryPaginationKey } from "@/components/chat/sidebar-history";
import { toast } from "@/components/chat/toast";
import type { VisibilityType } from "@/components/chat/visibility-selector";
import { useAutoResume } from "@/hooks/use-auto-resume";
import { DEFAULT_CHAT_MODEL } from "@/lib/ai/models";
import type { Vote } from "@/lib/db/schema";
import { ChatbotError } from "@/lib/errors";
import type { ChatMessage, PendingDeployment } from "@/lib/types";
import { fetcher, fetchWithErrorHandlers, generateUUID } from "@/lib/utils";

type ActiveChatContextValue = {
  chatId: string;
  messages: ChatMessage[];
  setMessages: UseChatHelpers<ChatMessage>["setMessages"];
  sendMessage: UseChatHelpers<ChatMessage>["sendMessage"];
  status: UseChatHelpers<ChatMessage>["status"];
  stop: UseChatHelpers<ChatMessage>["stop"];
  regenerate: UseChatHelpers<ChatMessage>["regenerate"];
  addToolApprovalResponse: UseChatHelpers<ChatMessage>["addToolApprovalResponse"];
  input: string;
  setInput: Dispatch<SetStateAction<string>>;
  isReadonly: boolean;
  isLoading: boolean;
  votes: Vote[] | undefined;
  
  currentMode: string;
  setCurrentMode: (id: string) => void;
  
  // Deployment Form State
  repoUrl: string;
  setRepoUrl: Dispatch<SetStateAction<string>>;
  region: string;
  setRegion: Dispatch<SetStateAction<string>>;
  budget: string;
  setBudget: Dispatch<SetStateAction<string>>;
  serviceType: string;
  setServiceType: Dispatch<SetStateAction<string>>;
  ccu: string;
  setCcu: Dispatch<SetStateAction<string>>;
  geography: string;
  setGeography: Dispatch<SetStateAction<string>>;
  providerTarget: string;
  setProviderTarget: Dispatch<SetStateAction<string>>;
  project: string;
  setProject: Dispatch<SetStateAction<string>>;
  deployAfterBlueprint: boolean;
  setDeployAfterBlueprint: Dispatch<SetStateAction<boolean>>;
  apiKeysJson: string;
  setApiKeysJson: Dispatch<SetStateAction<string>>;
  environmentVariablesJson: string;
  setEnvironmentVariablesJson: Dispatch<SetStateAction<string>>;
  dryRun: boolean;
  setDryRun: Dispatch<SetStateAction<boolean>>;
  pendingDeployment: PendingDeployment | null;
  setPendingDeployment: Dispatch<SetStateAction<PendingDeployment | null>>;
};

const ActiveChatContext = createContext<ActiveChatContextValue | null>(null);

function extractChatId(pathname: string): string | null {
  const match = pathname.match(/\/chat\/([^/]+)/);
  return match ? match[1] : null;
}

export function ActiveChatProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { setDataStream } = useDataStream();
  const { mutate } = useSWRConfig();

  const chatIdFromUrl = extractChatId(pathname);
  const isNewChat = !chatIdFromUrl;
  const newChatIdRef = useRef(generateUUID());
  const prevPathnameRef = useRef(pathname);

  if (isNewChat && prevPathnameRef.current !== pathname) {
    newChatIdRef.current = generateUUID();
  }
  prevPathnameRef.current = pathname;

  const chatId = chatIdFromUrl ?? newChatIdRef.current;

  const [currentMode, setCurrentMode] = useState("chat");
  const currentModeRef = useRef(currentMode);
  useEffect(() => {
    currentModeRef.current = currentMode;
  }, [currentMode]);

  // Deployment Form State
  const [repoUrl, setRepoUrl] = useState("");
  const [region, setRegion] = useState("ap-southeast");
  const [budget, setBudget] = useState("20");
  const [serviceType, setServiceType] = useState("fullstack");
  const [ccu, setCcu] = useState("100");
  const [geography, setGeography] = useState("Indonesia");
  const [providerTarget, setProviderTarget] = useState("auto");
  const [project, setProject] = useState("");
  const [deployAfterBlueprint, setDeployAfterBlueprint] = useState(false);
  const [apiKeysJson, setApiKeysJson] = useState("");
  const [environmentVariablesJson, setEnvironmentVariablesJson] = useState("");
  const [dryRun, setDryRun] = useState(true);
  const [pendingDeployment, setPendingDeployment] =
    useState<PendingDeployment | null>(null);
  
  const repoUrlRef = useRef(repoUrl);
  useEffect(() => { repoUrlRef.current = repoUrl; }, [repoUrl]);
  const regionRef = useRef(region);
  useEffect(() => { regionRef.current = region; }, [region]);
  const budgetRef = useRef(budget);
  useEffect(() => { budgetRef.current = budget; }, [budget]);
  const serviceTypeRef = useRef(serviceType);
  useEffect(() => { serviceTypeRef.current = serviceType; }, [serviceType]);
  const ccuRef = useRef(ccu);
  useEffect(() => { ccuRef.current = ccu; }, [ccu]);
  const geographyRef = useRef(geography);
  useEffect(() => { geographyRef.current = geography; }, [geography]);
  const providerTargetRef = useRef(providerTarget);
  useEffect(() => { providerTargetRef.current = providerTarget; }, [providerTarget]);
  const projectRef = useRef(project);
  useEffect(() => { projectRef.current = project; }, [project]);
  const deployAfterBlueprintRef = useRef(deployAfterBlueprint);
  useEffect(() => { deployAfterBlueprintRef.current = deployAfterBlueprint; }, [deployAfterBlueprint]);
  const apiKeysJsonRef = useRef(apiKeysJson);
  useEffect(() => { apiKeysJsonRef.current = apiKeysJson; }, [apiKeysJson]);
  const environmentVariablesJsonRef = useRef(environmentVariablesJson);
  useEffect(() => { environmentVariablesJsonRef.current = environmentVariablesJson; }, [environmentVariablesJson]);
  const dryRunRef = useRef(dryRun);
  useEffect(() => { dryRunRef.current = dryRun; }, [dryRun]);
  const pendingDeploymentRef = useRef(pendingDeployment);
  useEffect(() => { pendingDeploymentRef.current = pendingDeployment; }, [pendingDeployment]);

  const [input, setInput] = useState("");

  const { data: chatData, isLoading } = useSWR(
    isNewChat
      ? null
      : `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/messages?chatId=${chatId}`,
    fetcher,
    { revalidateOnFocus: false }
  );

  const initialMessages: ChatMessage[] = isNewChat
    ? []
    : (chatData?.messages ?? []);
  const visibility: VisibilityType = isNewChat
    ? "private"
    : (chatData?.visibility ?? "private");

  const {
    messages,
    setMessages,
    sendMessage,
    status,
    stop,
    regenerate,
    resumeStream,
    addToolApprovalResponse,
  } = useChat<ChatMessage>({
    id: chatId,
    messages: initialMessages,
    generateId: generateUUID,
    sendAutomaticallyWhen: ({ messages: currentMessages }) => {
      const lastMessage = currentMessages.at(-1);
      return (
        lastMessage?.parts?.some(
          (part) =>
            "state" in part &&
            part.state === "approval-responded" &&
            "approval" in part &&
            (part.approval as { approved?: boolean })?.approved === true
        ) ?? false
      );
    },
    transport: new DefaultChatTransport({
      api: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/chat`,
      fetch: fetchWithErrorHandlers,
      prepareSendMessagesRequest(request) {
        const lastMessage = request.messages.at(-1);
        const isToolApprovalContinuation =
          lastMessage?.role !== "user" ||
          request.messages.some((msg) =>
            msg.parts?.some((part) => {
              const state = (part as { state?: string }).state;
              return (
                state === "approval-responded" || state === "output-denied"
              );
            })
          );

        return {
          body: {
            id: request.id,
            ...(isToolApprovalContinuation
              ? { messages: request.messages }
              : { message: lastMessage }),
            mode: currentModeRef.current,
            repo: repoUrlRef.current,
            region: regionRef.current,
            budget: budgetRef.current ? Number(budgetRef.current) : 20,
            ccu: ccuRef.current ? Number(ccuRef.current) : 100,
            geography: geographyRef.current,
            serviceType: serviceTypeRef.current,
            providerTarget: providerTargetRef.current,
            project: projectRef.current,
            deployAfterBlueprint: deployAfterBlueprintRef.current,
            apiKeysJson: apiKeysJsonRef.current,
            environmentVariablesJson: environmentVariablesJsonRef.current,
            dryRun: dryRunRef.current,
            pendingDeployment: pendingDeploymentRef.current,
            ...request.body,
          },
        };
      },
    }),
    onData: (dataPart) => {
      if (dataPart.type === "data-pending-deployment") {
        setPendingDeployment(dataPart.data as PendingDeployment);
      }

      if (dataPart.type === "data-deployment-completed" && dataPart.data.ok) {
        setPendingDeployment(null);
      }

      setDataStream((ds) => (ds ? [...ds, dataPart] : []));
    },
    onFinish: () => {
      mutate(unstable_serialize(getChatHistoryPaginationKey));
    },
    onError: (error) => {
      if (error instanceof ChatbotError) {
        const cause =
          typeof error.cause === "string" && error.cause.trim()
            ? ` Detail: ${error.cause}`
            : "";

        toast({ type: "error", description: `${error.message}${cause}` });
      } else {
        toast({
          type: "error",
          description: error.message || "Oops, an error occurred!",
        });
      }
    },
  });

  const loadedChatIds = useRef(new Set<string>());

  if (isNewChat && !loadedChatIds.current.has(newChatIdRef.current)) {
    loadedChatIds.current.add(newChatIdRef.current);
  }

  useEffect(() => {
    if (loadedChatIds.current.has(chatId)) {
      return;
    }
    if (chatData?.messages) {
      loadedChatIds.current.add(chatId);
      setMessages(chatData.messages);
    }
  }, [chatId, chatData?.messages, setMessages]);

  const prevChatIdRef = useRef(chatId);
  useEffect(() => {
    if (prevChatIdRef.current !== chatId) {
      prevChatIdRef.current = chatId;
      if (isNewChat) {
        setMessages([]);
      }
    }
  }, [chatId, isNewChat, setMessages]);

  useEffect(() => {
    if (chatData && !isNewChat) {
      const cookieMode = document.cookie
        .split("; ")
        .find((row) => row.startsWith("chat-mode="))
        ?.split("=")[1];
      if (cookieMode) {
        setCurrentMode(decodeURIComponent(cookieMode));
      }
    }
  }, [chatData, isNewChat]);

  const hasAppendedQueryRef = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = params.get("query");
    if (query && !hasAppendedQueryRef.current) {
      hasAppendedQueryRef.current = true;
      window.history.replaceState(
        {},
        "",
        `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/chat/${chatId}`
      );
      sendMessage({
        role: "user" as const,
        parts: [{ type: "text", text: query }],
      });
    }
  }, [sendMessage, chatId]);

  useAutoResume({
    autoResume: !isNewChat && !!chatData,
    initialMessages,
    resumeStream,
    setMessages,
  });

  const isReadonly = isNewChat ? false : (chatData?.isReadonly ?? false);

  const { data: votes } = useSWR<Vote[]>(
    !isReadonly && messages.length >= 2
      ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/vote?chatId=${chatId}`
      : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const value = useMemo<ActiveChatContextValue>(
    () => ({
      chatId,
      messages,
      setMessages,
      sendMessage,
      status,
      stop,
      regenerate,
      addToolApprovalResponse,
      input,
      setInput,
      isReadonly,
      isLoading: !isNewChat && isLoading,
      votes,
      currentMode,
      setCurrentMode,
      repoUrl,
      setRepoUrl,
      region,
      setRegion,
      budget,
      setBudget,
      serviceType,
      setServiceType,
      ccu,
      setCcu,
      geography,
      setGeography,
      providerTarget,
      setProviderTarget,
      project,
      setProject,
      deployAfterBlueprint,
      setDeployAfterBlueprint,
      apiKeysJson,
      setApiKeysJson,
      environmentVariablesJson,
      setEnvironmentVariablesJson,
      dryRun,
      setDryRun,
      pendingDeployment,
      setPendingDeployment,
    }),
    [
      chatId,
      messages,
      setMessages,
      sendMessage,
      status,
      stop,
      regenerate,
      addToolApprovalResponse,
      input,
      isReadonly,
      isNewChat,
      isLoading,
      votes,
      currentMode,
      repoUrl,
      region,
      budget,
      serviceType,
      ccu,
      geography,
      providerTarget,
      project,
      deployAfterBlueprint,
      apiKeysJson,
      environmentVariablesJson,
      dryRun,
      pendingDeployment,
    ]
  );

  return (
    <ActiveChatContext.Provider value={value}>
      {children}
    </ActiveChatContext.Provider>
  );
}

export function useActiveChat() {
  const context = useContext(ActiveChatContext);
  if (!context) {
    throw new Error("useActiveChat must be used within ActiveChatProvider");
  }
  return context;
}
