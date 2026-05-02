import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Droplet,
  FileImage,
  Filter,
  MapPin,
  X,
  Zap,
} from "lucide-react-native";

import Colors from "../theme/colors";
import { api } from "../api/client";

type WorkStatus = "new" | "progress" | "done";

type AlertItem = {
  id: number;
  object_id: number;
  title: string;
  description: string;
  severity: string;
  alert_type: string;
  is_read: boolean;
  created_at: string;
  work_status: WorkStatus;
  photo_before_uri?: string | null;
  photo_after_uri?: string | null;
  technician_comment?: string | null;
  completed_at?: string | null;
};

export default function AlertsScreen() {
  const [incidents, setIncidents] = useState<AlertItem[]>([]);
  const [activeTab, setActiveTab] = useState<WorkStatus>("new");
  const [notice, setNotice] = useState("");
  const [selectedIncident, setSelectedIncident] = useState<AlertItem | null>(null);
  const [photoBefore, setPhotoBefore] = useState<string | null>(null);
  const [photoAfter, setPhotoAfter] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  const loadAlerts = async () => {
    try {
      const response = await api.get<AlertItem[]>("/alerts");
      setIncidents(response.data);
      setNotice("");
    } catch (e) {
      setNotice("Не удалось загрузить заявки. Проверьте backend.");
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const filteredIncidents = useMemo(() => {
    return incidents.filter((item) => item.work_status === activeTab);
  }, [incidents, activeTab]);

  const counts = useMemo(() => {
    return {
      new: incidents.filter((item) => item.work_status === "new").length,
      progress: incidents.filter((item) => item.work_status === "progress").length,
      done: incidents.filter((item) => item.work_status === "done").length,
    };
  }, [incidents]);

  const acceptIncident = async (id: number) => {
    try {
      const response = await api.patch(`/alerts/${id}/status`, {
        work_status: "progress",
      });

      setIncidents((prev) =>
        prev.map((item) => (item.id === id ? response.data : item))
      );

      setActiveTab("progress");
      setNotice(`Заявка #${id} принята в работу.`);
    } catch (e) {
      setNotice("Не удалось принять заявку в работу.");
    }
  };

  const openCompleteModal = (incident: AlertItem) => {
    setSelectedIncident(incident);
    setPhotoBefore(incident.photo_before_uri || null);
    setPhotoAfter(incident.photo_after_uri || null);
    setComment(incident.technician_comment || "");
  };

  const pickPhoto = async (type: "before" | "after") => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setNotice("Нет доступа к галерее.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      if (type === "before") {
        setPhotoBefore(result.assets[0].uri);
      } else {
        setPhotoAfter(result.assets[0].uri);
      }
    }
  };

  const completeIncident = async () => {
    if (!selectedIncident) return;

    if (!photoAfter) {
      setNotice("Сначала прикрепите фото ПОСЛЕ.");
      return;
    }

    try {
      const response = await api.patch(`/alerts/${selectedIncident.id}/complete`, {
        photo_before_uri: photoBefore,
        photo_after_uri: photoAfter,
        technician_comment: comment || "Заявка завершена в demo-режиме",
      });

      setIncidents((prev) =>
        prev.map((item) =>
          item.id === selectedIncident.id ? response.data : item
        )
      );

      setNotice(`Заявка #${selectedIncident.id} завершена с фотоотчётом.`);
      closeModal();
      setActiveTab("done");
    } catch (e) {
      setNotice("Не удалось завершить заявку.");
    }
  };

  const closeModal = () => {
    setSelectedIncident(null);
    setPhotoBefore(null);
    setPhotoAfter(null);
    setComment("");
  };

  return (
    <View style={styles.wrapper}>
      <ScrollView style={styles.page} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Заявки и инциденты</Text>
            <Text style={styles.subtitle}>Управление авариями и работами</Text>
          </View>

          <Pressable style={styles.filterButton} onPress={loadAlerts}>
            <Filter color={Colors.success} size={22} />
          </Pressable>
        </View>

        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <View style={styles.tabs}>
          <TabButton
            label="Новые"
            count={counts.new}
            active={activeTab === "new"}
            onPress={() => setActiveTab("new")}
          />
          <TabButton
            label="В работе"
            count={counts.progress}
            active={activeTab === "progress"}
            onPress={() => setActiveTab("progress")}
          />
          <TabButton
            label="Завершённые"
            count={counts.done}
            active={activeTab === "done"}
            onPress={() => setActiveTab("done")}
          />
        </View>

        {filteredIncidents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Заявок нет</Text>
            <Text style={styles.emptyText}>
              На главной нажмите «Смоделировать аварию» или обновите список.
            </Text>
          </View>
        ) : null}

        {filteredIncidents.map((item) => (
          <IncidentCard
            key={item.id}
            item={item}
            onAccept={() => acceptIncident(item.id)}
            onComplete={() => openCompleteModal(item)}
            onReport={() => openCompleteModal(item)}
          />
        ))}
      </ScrollView>

      <CompleteModal
        incident={selectedIncident}
        photoBefore={photoBefore}
        photoAfter={photoAfter}
        comment={comment}
        onClose={closeModal}
        onPickPhoto={pickPhoto}
        onChangeComment={setComment}
        onComplete={completeIncident}
      />
    </View>
  );
}

function TabButton({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.tabButton, active && styles.activeTabButton]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, active && styles.activeTabText]}>
        {label}
      </Text>

      <View style={[styles.tabCount, active && styles.activeTabCount]}>
        <Text style={[styles.tabCountText, active && styles.activeTabCountText]}>
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

function IncidentCard({
  item,
  onAccept,
  onComplete,
  onReport,
}: {
  item: AlertItem;
  onAccept: () => void;
  onComplete: () => void;
  onReport: () => void;
}) {
  const isCritical = item.severity === "critical";
  const color = isCritical ? Colors.danger : Colors.warning;

  const actionText =
    item.work_status === "new"
      ? "Принять в работу"
      : item.work_status === "progress"
      ? "Завершить с фотоотчётом"
      : "Открыть отчёт";

  const handleAction =
    item.work_status === "new"
      ? onAccept
      : item.work_status === "progress"
      ? onComplete
      : onReport;

  return (
    <View style={[styles.incidentCard, { borderColor: `${color}88` }]}>
      <View style={styles.incidentTop}>
        <View style={styles.idRow}>
          <Text style={styles.incidentId}>#{item.id}</Text>

          <View style={[styles.severityChip, { backgroundColor: `${color}18` }]}>
            <AlertTriangle color={color} size={13} />
            <Text style={[styles.severityText, { color }]}>
              {isCritical ? "Критично" : "Внимание"}
            </Text>
          </View>
        </View>

        <View style={styles.resourceChip}>
          {item.alert_type === "leak" ? (
            <Droplet color={Colors.primary} size={15} />
          ) : (
            <Zap color={Colors.warning} size={15} />
          )}
          <Text style={styles.resourceText}>{formatAlertType(item.alert_type)}</Text>
        </View>
      </View>

      <Text style={styles.incidentTitle}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.metaRow}>
        <MapPin color="#8BA0B8" size={15} />
        <Text style={styles.metaText}>Объект #{item.object_id}</Text>
      </View>

      <View style={styles.timeRow}>
        <View style={styles.timerBlock}>
          {item.work_status === "done" ? (
            <CheckCircle2 color={Colors.success} size={15} />
          ) : (
            <Clock3 color={Colors.success} size={15} />
          )}
          <Text style={styles.timerText}>{formatWorkStatus(item.work_status)}</Text>
        </View>

        <Text style={styles.timeText}>
          {new Date(item.created_at).toLocaleString("ru-RU")}
        </Text>
      </View>

      {item.work_status === "done" && item.photo_after_uri ? (
        <View style={styles.reportBadge}>
          <FileImage color={Colors.success} size={15} />
          <Text style={styles.reportBadgeText}>Фотоотчёт прикреплён</Text>
        </View>
      ) : null}

      <Pressable
        style={[
          styles.actionButton,
          item.work_status === "done" && styles.doneButton,
        ]}
        onPress={handleAction}
      >
        <Text style={styles.actionButtonText}>{actionText}</Text>
      </Pressable>
    </View>
  );
}

function CompleteModal({
  incident,
  photoBefore,
  photoAfter,
  comment,
  onClose,
  onPickPhoto,
  onChangeComment,
  onComplete,
}: {
  incident: AlertItem | null;
  photoBefore: string | null;
  photoAfter: string | null;
  comment: string;
  onClose: () => void;
  onPickPhoto: (type: "before" | "after") => void;
  onChangeComment: (value: string) => void;
  onComplete: () => void;
}) {
  const isDone = incident?.work_status === "done";

  return (
    <Modal visible={!!incident} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <X color="#6B7C93" size={20} />
          </Pressable>

          <Text style={styles.modalTitle}>
            {isDone ? "Фотоотчёт заявки" : "Завершить заявку"}
          </Text>

          <Text style={styles.modalText}>
            {incident
              ? `Заявка #${incident.id}: ${incident.title}`
              : "Заявка не выбрана"}
          </Text>

          <View style={styles.photoRow}>
            <PhotoPickerBox
              title="Фото ДО"
              uri={photoBefore}
              onPress={() => onPickPhoto("before")}
            />

            <PhotoPickerBox
              title="Фото ПОСЛЕ"
              uri={photoAfter}
              onPress={() => onPickPhoto("after")}
            />
          </View>

          <TextInput
            value={comment}
            onChangeText={onChangeComment}
            placeholder="Комментарий техника"
            placeholderTextColor="#8BA0B8"
            multiline
            editable={!isDone}
            style={styles.commentInput}
          />

          {!isDone ? (
            <Pressable style={styles.completeButton} onPress={onComplete}>
              <CheckCircle2 color="#fff" size={18} />
              <Text style={styles.completeButtonText}>Завершить заявку</Text>
            </Pressable>
          ) : null}

          <Pressable style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelButtonText}>Закрыть</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

function PhotoPickerBox({
  title,
  uri,
  onPress,
}: {
  title: string;
  uri: string | null;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.photoBoxSmall} onPress={onPress}>
      {uri ? (
        <Image source={{ uri }} style={styles.photoSmall} />
      ) : (
        <>
          <FileImage color="#8BA0B8" size={28} />
          <Text style={styles.photoText}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

function formatAlertType(type: string) {
  if (type === "leak") return "Вода";
  if (type === "equipment") return "Оборудование";
  if (type === "budget") return "Бюджет";
  if (type === "power") return "Электричество";
  return "Событие";
}

function formatWorkStatus(status: WorkStatus) {
  if (status === "new") return "Новая заявка";
  if (status === "progress") return "В работе";
  return "Завершено";
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#EEF9F3",
  },
  page: {
    flex: 1,
    backgroundColor: "#EEF9F3",
  },
  content: {
    padding: 18,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  title: {
    fontSize: 29,
    fontWeight: "900",
    color: "#063F35",
  },
  subtitle: {
    marginTop: 6,
    color: "#5E7A8E",
    fontWeight: "600",
  },
  filterButton: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  notice: {
    backgroundColor: "#EAF2FF",
    color: Colors.primary,
    padding: 12,
    borderRadius: 16,
    marginBottom: 14,
    fontWeight: "700",
  },
  tabs: {
    flexDirection: "row",
    marginBottom: 18,
  },
  tabButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 18,
    marginRight: 8,
  },
  activeTabButton: {
    backgroundColor: Colors.success,
  },
  tabText: {
    fontWeight: "900",
    color: "#5E6F86",
    fontSize: 12,
  },
  activeTabText: {
    color: "#fff",
  },
  tabCount: {
    marginLeft: 7,
    backgroundColor: "#E0E8EF",
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  activeTabCount: {
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  tabCountText: {
    fontWeight: "900",
    color: "#5E6F86",
    fontSize: 11,
  },
  activeTabCountText: {
    color: "#fff",
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
  },
  emptyTitle: {
    fontWeight: "900",
    fontSize: 17,
    color: "#0B1B2B",
  },
  emptyText: {
    marginTop: 6,
    color: "#6B7C93",
    lineHeight: 20,
  },
  incidentCard: {
    backgroundColor: "#fff",
    borderRadius: 26,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    shadowColor: "#0B1B2B",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  incidentTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  idRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  incidentId: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
    marginRight: 8,
  },
  severityChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  severityText: {
    marginLeft: 4,
    fontWeight: "900",
    fontSize: 12,
  },
  resourceChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF2FF",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  resourceText: {
    marginLeft: 6,
    color: Colors.primary,
    fontWeight: "900",
    fontSize: 12,
  },
  incidentTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  description: {
    marginTop: 10,
    color: "#6B7C93",
    fontWeight: "700",
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  metaText: {
    marginLeft: 7,
    color: "#6B7C93",
    fontWeight: "700",
    fontSize: 13,
  },
  timeRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timerBlock: {
    flexDirection: "row",
    alignItems: "center",
  },
  timerText: {
    marginLeft: 7,
    color: Colors.success,
    fontWeight: "900",
  },
  timeText: {
    color: "#6B7C93",
    fontWeight: "800",
    fontSize: 12,
  },
  reportBadge: {
    marginTop: 14,
    backgroundColor: "#F2FBF7",
    borderRadius: 14,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  reportBadgeText: {
    marginLeft: 7,
    color: Colors.success,
    fontWeight: "900",
    fontSize: 12,
  },
  actionButton: {
    marginTop: 20,
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  doneButton: {
    backgroundColor: "#7A8AA0",
  },
  actionButtonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(11, 27, 43, 0.45)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 22,
  },
  closeButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 2,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0B1B2B",
  },
  modalText: {
    marginTop: 8,
    color: "#6B7C93",
    lineHeight: 20,
    fontWeight: "600",
  },
  photoRow: {
    flexDirection: "row",
    marginTop: 18,
  },
  photoBoxSmall: {
    flex: 1,
    height: 150,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#DDEFE6",
    backgroundColor: "#F5F8FA",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginRight: 8,
  },
  photoSmall: {
    width: "100%",
    height: "100%",
  },
  photoText: {
    marginTop: 10,
    color: "#6B7C93",
    fontWeight: "900",
    textAlign: "center",
  },
  commentInput: {
    minHeight: 90,
    backgroundColor: "#F5F8FA",
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    color: "#0B1B2B",
    fontWeight: "700",
    textAlignVertical: "top",
  },
  completeButton: {
    marginTop: 16,
    backgroundColor: Colors.success,
    borderRadius: 18,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  completeButtonText: {
    marginLeft: 8,
    color: "#fff",
    fontWeight: "900",
  },
  cancelButton: {
    marginTop: 10,
    backgroundColor: "#F2F6F8",
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#6B7C93",
    fontWeight: "900",
  },
});