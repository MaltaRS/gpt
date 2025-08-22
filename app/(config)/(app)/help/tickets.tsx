import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  VStack,
  HStack,
  Text,
  Input,
  InputSlot,
  InputIcon,
  InputField,
  Pressable,
  Menu,
  Spinner,
  Box,
  Divider,
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  Textarea,
  TextareaInput,
  Avatar,
  AvatarFallbackText,
} from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { GoBack } from "@/components/ui/GoBack";
import { HelpNewTicket } from "@/components/tabs/config/help/HelpNewTicket";

import {
  Search,
  X,
  RefreshCcw,
  LifeBuoy,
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

// helpers visuais
function statusChip(status?: HelpTicket["status"]) {
  switch (status) {
    case "OPEN":
      return { bg: "#E0F2FE", text: "#0369A1", label: "Aberto" };
    case "IN_PROGRESS":
      return { bg: "#FEF3C7", text: "#B45309", label: "Em andamento" };
    case "PENDING":
      return { bg: "#F3F4F6", text: "#6B7280", label: "Pendente" };
    case "RESOLVED":
      return { bg: "#ECFDF5", text: "#065F46", label: "Resolvido" };
    case "CLOSED":
      return { bg: "#F3F4F6", text: "#6B7280", label: "Fechado" };
    default:
      return { bg: "#F3F4F6", text: "#6B7280", label: "—" };
  }
}

function categoryIcon(cat: HelpCategoryCode) {
  switch (cat) {
    case "payment":
      return <Octicons name="credit-card" size={18} color={Colors.blue600} />;
    case "account":
      return <Octicons name="person" size={18} color={Colors.blue600} />;
    case "message":
      return <Octicons name="comment-discussion" size={18} color={Colors.blue600} />;
    case "other":
    default:
      return <Octicons name="question" size={18} color={Colors.blue600} />;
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
        color={Colors.gray800}
        lineHeight={24}
      >
        Meus chamados
      </Text>
      <Menu
        placement="bottom right"
        bgColor="$white"
        rounded={12}
        py="$0"
        trigger={({ ...triggerProps }) => (
          <Pressable
            p="$2"
            borderRadius="full"
            alignItems="center"
            justifyContent="center"
            {...triggerProps}
          >
            <MaterialIcons name="support-agent" size={24} color={Colors.gray800} />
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
          <FilePlus2 size={16} color={Colors.gray800} />
          <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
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
          <RefreshCcw size={16} color={Colors.gray800} />
          <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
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
              <Search size={18} color={Colors.gray400} />
            </InputIcon>
          </InputSlot>

          <InputField
            pl="$3"
            bgColor="$gray100"
            placeholder="Pesquisar chamados"
            fontFamily="$Inter_400Regular"
            placeholderTextColor={Colors.gray400}
            size="md"
            value={search}
            onChangeText={setSearch}
          />

          {search.trim() !== "" && (
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <X size={18} color="#62656b" />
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
            <Inbox size={28} color={Colors.gray400} />
            <Text color="$gray500">Nenhum chamado encontrado</Text>
          </VStack>
        )}

        {latestTickets.map((t) => {
          const chip = statusChip(t.status);
          return (
            <Pressable
              key={t.id}
              onPress={() => setOpenDetailsId(t.id)}
              p="$3"
              bg="$white"
              rounded="$lg"
              borderWidth={1}
              borderColor="$gray200"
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
                    {categoryIcon(t.category)}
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
                      <Text fontSize="$2xs" color="$gray500" ml="$2">
                        {formatDate(t.updatedAt)}
                      </Text>
                    </HStack>
                    <Text numberOfLines={1} color="$gray600" fontSize="$xs">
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
                <ChevronRight size={18} color={Colors.gray400} />
              </HStack>
            </Pressable>
          );
        })}
      </VStack>

      {/* Actionsheet de Detalhes */}
      <Actionsheet isOpen={!!openDetailsId} onClose={() => setOpenDetailsId(null)} zIndex={999}>
        <ActionsheetBackdrop backgroundColor="#0006" />
        <ActionsheetContent
          bgColor="#FFF"
          borderTopLeftRadius={18}
          borderTopRightRadius={18}
          px={0}
          pt={0}
          style={{
            minHeight: 420,
            borderTopWidth: 0,
            shadowColor: "#000",
            shadowOpacity: 0.03,
            elevation: 5,
          }}
        >
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator bgColor="#E5E5E5" />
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
              bgColor="$white"
              rounded={12}
              py="$0"
              trigger={({ ...triggerProps }) => (
                <Pressable
                  p="$2"
                  borderRadius="full"
                  alignItems="center"
                  justifyContent="center"
                  {...triggerProps}
                >
                  <RefreshCcw size={18} color={Colors.gray800} />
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
                  <CheckCircle2 size={16} color={Colors.gray800} />
                )}
                <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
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
                  <RefreshCcw size={16} color={Colors.gray800} />
                )}
                <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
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
                      bg={isMine ? Colors.blue50 : "$gray100"}
                      px="$3"
                      py="$2"
                      rounded="$lg"
                      borderWidth={1}
                      borderColor={isMine ? Colors.blue200 : "$gray200"}
                    >
                      <Text color="$gray800">{m.body}</Text>
                      <Text mt="$1" fontSize="$2xs" color="$gray500">
                        {formatDate(m.createdAt)}
                      </Text>
                    </Box>
                  </HStack>
                );
              })}

            {!selectedTicketQuery.isLoading &&
              !selectedTicketQuery.data?.messages?.length && (
                <HStack alignItems="center" justifyContent="center" py="$6" gap="$2">
                  <Inbox size={18} color={Colors.gray400} />
                  <Text color="$gray500">Sem mensagens ainda</Text>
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
                  style={{ color: "#222", fontSize: 15, backgroundColor: "transparent" }}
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
                    <Paperclip size={16} color={Colors.gray600} />
                    <Text color="$gray600">Anexar</Text>
                  </HStack>
                </Pressable>

                <Pressable
                  onPress={() => replyMutation.mutate()}
                  disabled={!replyText.trim() || replyMutation.isPending}
                  px="$4"
                  py="$3"
                  rounded="$full"
                  bg={replyText.trim() ? Colors.primaryDefault : "#B2D4F7"}
                >
                  <HStack alignItems="center" gap="$2">
                    {replyMutation.isPending ? (
                      <Spinner color="$white" />
                    ) : (
                      <Send size={16} color="#fff" />
                    )}
                    <Text color="$white" fontFamily="$Inter_600SemiBold">
                      Enviar
                    </Text>
                  </HStack>
                </Pressable>
              </HStack>
            </VStack>
          </KeyboardAvoidingView>
        </ActionsheetContent>
      </Actionsheet>

      {/* Modal: Abrir novo chamado */}
      <HelpNewTicket isOpen={showNewTicket} onClose={() => setShowNewTicket(false)} />
    </BaseContainer>
  );
}
