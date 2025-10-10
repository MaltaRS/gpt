import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  Avatar,
  AvatarFallbackText,
  Box,
  Divider,
  HStack,
  Input,
  InputField,
  InputIcon,
  InputSlot,
  Menu,
  Pressable,
  Spinner,
  Text,
  Textarea,
  TextareaInput,
  VStack,
  Icon,
} from "@/gluestackComponents";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { GoBack } from "@/components/ui/GoBack";
import { HelpNewTicket } from "@/components/tabs/config/help/HelpNewTicket";

import {
  Search,
  X,
  RefreshCcw,
  FilePlus2,
  ChevronRight,
  Inbox,
  Paperclip,
  Send,
  CheckCircle2,
} from "lucide-react-native";
import Octicons from "@expo/vector-icons/Octicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import {
  supportService,
  HelpCategoryCode,
  HelpTicket,
  HelpMessage,
} from "@/connection/help/SupportService";
import { formatDate } from "@/utils/formatters";

/** Chips de status -> sempre retornam TOKENS, não hex */
function statusChip(status?: HelpTicket["status"]) {
  switch (status) {
    case "OPEN":
      return { bg: "$blue100", text: "$blue800", label: "Aberto" };
    case "IN_PROGRESS":
      return { bg: "$amber100", text: "$amber800", label: "Em andamento" };
    case "PENDING":
      return { bg: "$gray100", text: "$gray600", label: "Pendente" };
    case "RESOLVED":
      return { bg: "$emerald100", text: "$emerald800", label: "Resolvido" };
    case "CLOSED":
      return { bg: "$gray100", text: "$gray600", label: "Fechado" };
    default:
      return { bg: "$gray100", text: "$gray600", label: "—" };
  }
}

/** Ícone por categoria -> usa <Icon as={...} color="$token" /> */
function CategoryIcon({ cat }: { cat: HelpCategoryCode }) {
  const baseProps = { size: "sm" as const, color: "$blue600" };
  switch (cat) {
    case "payment":
      return <Icon as={Octicons} name="credit-card" {...baseProps} />;
    case "account":
      return <Icon as={Octicons} name="person" {...baseProps} />;
    case "message":
      return <Icon as={Octicons} name="comment-discussion" {...baseProps} />;
    case "other":
    default:
      return <Icon as={Octicons} name="question" {...baseProps} />;
  }
}

function labelFromCategory(c: HelpCategoryCode) {
  switch (c) {
    case "payment":
      return "Pagamento";
    case "account":
      return "Conta";
    case "message":
      return "Mensagem";
    default:
      return "Outros motivos";
  }
}

export default function TicketsScreen() {
  const router = useRouter();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [showNewTicket, setShowNewTicket] = useState(false);

  const [openDetailsId, setOpenDetailsId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  // Lista base
  const ticketsQuery = useQuery({
    queryKey: ["supportTickets", { search }],
    queryFn: () => supportService.getMyTickets({ search: search || undefined }),
  });

  // Últimos 20 por atualização mais recente
  const latestTickets = useMemo(() => {
    const data = ticketsQuery.data ?? [];
    const sorted = [...data].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return sorted.slice(0, 20);
  }, [ticketsQuery.data]);

  // Detalhes
  const selectedTicketQuery = useQuery({
    queryKey: ["supportTicket", openDetailsId],
    queryFn: () => supportService.getTicket(openDetailsId as number),
    enabled: !!openDetailsId,
  });

  // Enviar resposta
  const replyMutation = useMutation({
    mutationFn: async () => {
      if (!openDetailsId || !replyText.trim()) return;
      return supportService.reply(openDetailsId, replyText.trim());
    },
    onSuccess: async () => {
      setReplyText("");
      await qc.invalidateQueries({ queryKey: ["supportTicket", openDetailsId] });
      await qc.invalidateQueries({ queryKey: ["supportTickets"] });
    },
  });

  // Encerrar
  const closeMutation = useMutation({
    mutationFn: async () => {
      if (!openDetailsId) return;
      return supportService.close(openDetailsId);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["supportTicket", openDetailsId] });
      await qc.invalidateQueries({ queryKey: ["supportTickets"] });
    },
  });

  // Reabrir
  const reopenMutation = useMutation({
    mutationFn: async () => {
      if (!openDetailsId) return;
      return supportService.reopen(openDetailsId);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["supportTicket", openDetailsId] });
      await qc.invalidateQueries({ queryKey: ["supportTickets"] });
    },
  });

  const LocalHeader = () => (
    <HStack justifyContent="space-between" alignItems="center">
      <GoBack onPress={() => router.back()} />
      <Text
        flex={1}
        textAlign="center"
        fontFamily="$Inter_500Medium"
        fontSize={16}
        color="$gray800"
        lineHeight={24}
      >
        Meus chamados
      </Text>

      <Menu
        placement="bottom right"
        bgColor="$background0"
        rounded={12}
        py="$0"
        trigger={({ ...triggerProps }) => (
          <Pressable
            p="$2"
            borderRadius="$full"
            alignItems="center"
            justifyContent="center"
            {...triggerProps}
          >
            <Icon as={MaterialIcons} name="support-agent" size="lg" color="$gray800" />
          </Pressable>
        )}
      >
        <Menu.Item
          onPress={() => setShowNewTicket(true)}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue="Abrir chamado"
        >
          <Icon as={FilePlus2} size="sm" color="$gray800" />
          <Text ml="$3" fontSize={14} color="$text900" fontWeight="$medium">
            Abrir chamado
          </Text>
        </Menu.Item>

        <Menu.Item
          onPress={() => ticketsQuery.refetch()}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue="Atualizar"
        >
          <Icon as={RefreshCcw} size="sm" color="$gray800" />
          <Text ml="$3" fontSize={14} color="$text900" fontWeight="$medium">
            Atualizar
          </Text>
        </Menu.Item>
      </Menu>
    </HStack>
  );

  return (
    <BaseContainer>
      <LocalHeader />

      {/* Busca */}
      <VStack mt="$6" gap="$4">
        <Input
          w="100%"
          variant="rounded"
          bgColor="$gray100"
          size="md"
          borderWidth={0}
          alignItems="center"
        >
          <InputSlot bgColor="$gray100" pl="$5">
            <InputIcon>
              <Icon as={Search} size="sm" color="$text400" />
            </InputIcon>
          </InputSlot>

          <InputField
            pl="$3"
            bgColor="$gray100"
            placeholder="Pesquisar chamados"
            fontFamily="$Inter_400Regular"
            placeholderTextColor="$text400"
            size="md"
            value={search}
            onChangeText={setSearch}
          />

          {search.trim() !== "" && (
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <Icon as={X} size="sm" color="$secondary500" />
              </InputIcon>
            </InputSlot>
          )}
        </Input>
      </VStack>

      {/* Lista dos últimos 20 */}
      <VStack mt="$4" gap="$2">
        {(ticketsQuery.isLoading || ticketsQuery.isRefetching) && (
          <HStack alignItems="center" justifyContent="center" py="$6">
            <Spinner size="large" />
          </HStack>
        )}

        {!ticketsQuery.isLoading && latestTickets.length === 0 && (
          <VStack alignItems="center" justifyContent="center" py="$10" gap="$3">
            <Icon as={Inbox} size="md" color="$text400" />
            <Text color="$text500">Nenhum chamado encontrado</Text>
          </VStack>
        )}

        {latestTickets.map((t) => {
          const chip = statusChip(t.status);
          return (
            <Pressable
              key={t.id}
              onPress={() => setOpenDetailsId(t.id)}
              p="$3"
              bg="$background0"
              rounded="$lg"
              borderWidth={1}
              borderColor="$border200"
              mb="$2"
            >
              <HStack alignItems="center" justifyContent="space-between" gap="$3">
                <HStack alignItems="center" gap="$3" flex={1}>
                  <Box
                    bg="$blue50"
                    w={40}
                    h={40}
                    rounded={20}
                    alignItems="center"
                    justifyContent="center"
                  >
                    <CategoryIcon cat={t.category} />
                  </Box>

                  <VStack flex={1} gap="$1">
                    <HStack alignItems="center" justifyContent="space-between">
                      <Text
                        numberOfLines={1}
                        fontFamily="$Inter_600SemiBold"
                        color="$gray800"
                      >
                        {t.subject || labelFromCategory(t.category)}
                      </Text>
                      <Text fontSize="$2xs" color="$text500" ml="$2">
                        {formatDate(t.updatedAt)}
                      </Text>
                    </HStack>

                    <Text numberOfLines={1} color="$text600" fontSize="$xs">
                      {t.lastMessagePreview || "Sem mensagens"}
                    </Text>

                    <HStack mt="$1" alignItems="center" gap="$2">
                      <Box
                        bg={chip.bg}
                        px="$2"
                        py="$1"
                        rounded="$full"
                        alignItems="center"
                        justifyContent="center"
                      >
                        <Text fontSize="$2xs" color={chip.text} bold>
                          {chip.label}
                        </Text>
                      </Box>

                      {t.unread ? (
                        <Box
                          bg="$red500"
                          w={8}
                          h={8}
                          rounded="$full"
                          alignItems="center"
                          justifyContent="center"
                        />
                      ) : null}
                    </HStack>
                  </VStack>
                </HStack>

                <Icon as={ChevronRight} size="sm" color="$text400" />
              </HStack>
            </Pressable>
          );
        })}
      </VStack>

      {/* Actionsheet de Detalhes */}
      <Actionsheet isOpen={!!openDetailsId} onClose={() => setOpenDetailsId(null)} zIndex={999}>
        <ActionsheetBackdrop backgroundColor="$black6" />
        <ActionsheetContent
          bgColor="$background0"
          borderTopLeftRadius={18}
          borderTopRightRadius={18}
          px={0}
          pt={0}
          // sem shadowColor em RN (evita hexa) — rely no tema
        >
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator bgColor="$text100" />
          </ActionsheetDragIndicatorWrapper>

          {/* Header do detalhe */}
          <HStack w="100%" justifyContent="space-between" alignItems="center" px={12} mt="$1">
            <Text
              fontSize="$md"
              fontFamily="$Inter_600SemiBold"
              color="$gray800"
              textAlign="center"
              flex={1}
            >
              Detalhes do chamado
            </Text>

            <Menu
              placement="bottom right"
              bgColor="$background0"
              rounded={12}
              py="$0"
              trigger={({ ...triggerProps }) => (
                <Pressable
                  p="$2"
                  borderRadius="$full"
                  alignItems="center"
                  justifyContent="center"
                  {...triggerProps}
                >
                  <Icon as={RefreshCcw} size="sm" color="$gray800" />
                </Pressable>
              )}
            >
              {/* Encerrar */}
              <Menu.Item
                onPress={() => closeMutation.mutate()}
                isDisabled={
                  !openDetailsId ||
                  selectedTicketQuery.data?.status === "CLOSED" ||
                  selectedTicketQuery.data?.status === "RESOLVED" ||
                  closeMutation.isPending
                }
                justifyContent="flex-start"
                alignItems="center"
                py="$3"
                pl="$4"
                textValue="Encerrar chamado"
              >
                {closeMutation.isPending ? (
                  <Spinner size="small" />
                ) : (
                  <Icon as={CheckCircle2} size="sm" color="$gray800" />
                )}
                <Text ml="$3" fontSize={14} color="$text900" fontWeight="$medium">
                  Encerrar chamado
                </Text>
              </Menu.Item>

              {/* Reabrir */}
              <Menu.Item
                onPress={() => reopenMutation.mutate()}
                isDisabled={
                  !openDetailsId ||
                  !(
                    selectedTicketQuery.data?.status === "CLOSED" ||
                    selectedTicketQuery.data?.status === "RESOLVED"
                  ) ||
                  reopenMutation.isPending
                }
                justifyContent="flex-start"
                alignItems="center"
                py="$3"
                pl="$4"
                textValue="Reabrir chamado"
              >
                {reopenMutation.isPending ? (
                  <Spinner size="small" />
                ) : (
                  <Icon as={RefreshCcw} size="sm" color="$gray800" />
                )}
                <Text ml="$3" fontSize={14} color="$text900" fontWeight="$medium">
                  Reabrir chamado
                </Text>
              </Menu.Item>
            </Menu>
          </HStack>

          <Divider mt="$2" />

          {/* Mensagens */}
          <VStack px="$4" py="$3" gap="$3" flexGrow={1} maxHeight={420}>
            {selectedTicketQuery.isLoading && (
              <HStack alignItems="center" justifyContent="center" py="$6">
                <Spinner size="large" />
              </HStack>
            )}

            {!selectedTicketQuery.isLoading &&
              selectedTicketQuery.data?.messages?.map((m: HelpMessage) => {
                const isMine = m.sender === "USER";
                return (
                  <HStack
                    key={m.id}
                    justifyContent={isMine ? "flex-end" : "flex-start"}
                    w="100%"
                  >
                    {!isMine && (
                      <Avatar mr="$2" size="sm">
                        <AvatarFallbackText>Suporte</AvatarFallbackText>
                      </Avatar>
                    )}

                    <Box
                      maxWidth="80%"
                      bg={isMine ? "$blue50" : "$gray100"}
                      px="$3"
                      py="$2"
                      rounded="$lg"
                      borderWidth={1}
                      borderColor={isMine ? "$blue200" : "$gray200"}
                    >
                      <Text color="$gray800">{m.body}</Text>
                      <Text mt="$1" fontSize="$2xs" color="$text500">
                        {formatDate(m.createdAt)}
                      </Text>
                    </Box>
                  </HStack>
                );
              })}

            {!selectedTicketQuery.isLoading &&
              !selectedTicketQuery.data?.messages?.length && (
                <HStack alignItems="center" justifyContent="center" py="$6" gap="$2">
                  <Icon as={Inbox} size="sm" color="$text400" />
                  <Text color="$text500">Sem mensagens ainda</Text>
                </HStack>
              )}
          </VStack>

          {/* Composer */}
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
          >
            <VStack px="$4" pb="$4" pt="$2" gap="$2">
              <Textarea
                size="md"
                w="100%"
                minH={70}
                bg="$gray100"
                borderRadius={10}
                borderWidth={0}
                py={2}
                px={3}
              >
                <TextareaInput
                  value={replyText}
                  onChangeText={setReplyText}
                  placeholder="Escreva sua mensagem..."
                  // sem color hexa aqui; deixamos o tema cuidar do texto
                  maxLength={1000}
                  multiline
                />
              </Textarea>

              <HStack justifyContent="space-between" alignItems="center">
                <Pressable
                  onPress={() => {}}
                  disabled
                  opacity={0.5}
                  px="$3"
                  py="$2"
                  rounded="$md"
                  bg="$gray100"
                  borderWidth={1}
                  borderColor="$gray200"
                >
                  <HStack alignItems="center" gap="$2">
                    <Icon as={Paperclip} size="sm" color="$text600" />
                    <Text color="$text600">Anexar</Text>
                  </HStack>
                </Pressable>

                <Pressable
                  onPress={() => replyMutation.mutate()}
                  disabled={!replyText.trim() || replyMutation.isPending}
                  px="$4"
                  py="$3"
                  rounded="$full"
                  bg={replyText.trim() ? "$primaryDefault" : "$primaryLight"}
                >
                  <HStack alignItems="center" gap="$2">
                    {replyMutation.isPending ? (
                      <Spinner color="$background0" />
                    ) : (
                      <Icon as={Send} size="sm" color="$background0" />
                    )}
                    <Text color="$background0" fontFamily="$Inter_600SemiBold">
                      Enviar
                    </Text>
                  </HStack>
                </Pressable>
              </HStack>
            </VStack>
          </KeyboardAvoidingView>
        </ActionsheetContent>
      </Actionsheet>

      <HelpNewTicket isOpen={showNewTicket} onClose={() => setShowNewTicket(false)} />
    </BaseContainer>
  );
}
