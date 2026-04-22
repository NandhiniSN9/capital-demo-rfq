import { useChatStore } from '@/store/chatStore';
import { usePersonaStore } from '@/store/personaStore';
import { streamMockResponse } from '@/services/mockAI';

/**
 * Hook that returns a sendQuestion function.
 * Uses client-side mock AI (no server needed) for static deployment.
 */
export function useSendQuestion() {
  const addUserMessage = useChatStore((s) => s.addUserMessage);
  const startStreaming = useChatStore((s) => s.startStreaming);
  const appendStreamToken = useChatStore((s) => s.appendStreamToken);
  const completeStream = useChatStore((s) => s.completeStream);
  const isStreaming = useChatStore((s) => s.isStreaming);

  const activePersona = usePersonaStore((s) => s.activePersona);
  const companySetup = usePersonaStore((s) => s.companySetup);
  const activeSimulation = usePersonaStore((s) => s.activeSimulation);

  const sendQuestion = (question: string) => {
    if (!question.trim() || isStreaming) return;

    addUserMessage(question);
    const msgId = `assistant-${Date.now()}`;
    startStreaming(msgId);

    // Pass company name so responses are rebranded for the active persona
    const companyName = companySetup?.name;

    streamMockResponse(
      question,
      {
        onToken: (token) => appendStreamToken(token),
        onMetadata: (metadata) => completeStream(metadata),
        onDone: () => {},
      },
      { companyName, simulationResponseIds: activeSimulation?.responseIds }
    );
  };

  return { sendQuestion, isStreaming };
}
