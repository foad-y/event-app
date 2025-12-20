/* eslint-disable prettier/prettier */
import { IconButton } from "@react-native-material/core";
import React, { useEffect, useState } from "react";
import { View, TouchableWithoutFeedback, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Block, Text } from '../components'
import { useTheme } from "../hooks";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import ModalDeleteUser from "./ModalDeleteUser";
import ModalDetails from "./ModalDetails";
import Toast from "react-native-root-toast";
import axiosInstance from '../services/axiosInstance';
import formatDate from '../services/toPersianDate';

type EventTypeProps = {
  db: any;
  data: {
    id: number,
    userId: number,
    userName: string,
    eventName: string,
    workPlace: string | null,
    eventPlace: string | null,
    observer: string,
    eventText: string | null,
    interpretation: string | null,
    feedback: string | null,
    feedbackDescription: string | null,
    score: number,
    created_At: string
  };
  reRender: () => void;
  openDetails: () => void;
  setEditData: any,
  open: any,
  onClose: any,
  User: any,
}

const Event = ({ db, data, reRender, setEditData, User }: EventTypeProps) => {
  const { sizes, colors } = useTheme();
  const [validationForDelete, setValidationForDelete] = useState<boolean>(false);
  const [press, setPress] = useState<boolean>(false);
  const [openDetailsData, setOpenDetailsData] = useState(null);
  const [sendingReport, setSendingReport] = useState<boolean>(false);


  // تابع تبدیل امتیاز به رنگ
  const getScoreColor = (score: number) => {
    const color = {
      'ضعیف': '#e74c3c',
      'خوب': '#e67e22',
      'خیلی خوب': '#f39c12',
      'عالی': '#27ae60'
    }
    return color[score] || color[0];
  };

  // تابع تبدیل امتیاز به متن
  const getScoreLabel = (score: number) => {
    if (score >= 4) return 'عالی';
    if (score >= 3) return 'خوب';
    if (score >= 2) return 'متوسط';
    return 'ضعیف';
  };

  const handleDeleteEvent = () => {
    db.transaction(
      (tx: any) => {
        tx.executeSql("delete from events where id = ?", [data.id]);
        reRender();
        Toast.show('رویداد با موفقیت حذف شد', {
          duration: 2000,
          backgroundColor: '#e74c3c',
          animation: true,
          containerStyle: { borderRadius: 10 }
        });
        setValidationForDelete(false);
      },
      null,
    );
  }

  // تابع ارسال گزارش به دانشجو
  const handleSendReport = async () => {
    if (!User?.phoneNumber) {
      Toast.show('شماره تلفن دانشجو یافت نشد', {
        duration: 2000,
        backgroundColor: '#e74c3c',
        animation: true,
        containerStyle: { borderRadius: 10 }
      });
      return;
    }

    setSendingReport(true);

    try {
      let feedbackTitles = [];
      if (data.feedback) {
        try {
          const feedbackArray = JSON.parse(data.feedback);
          // استخراج فقط titleها از هر آیتم
          feedbackTitles = feedbackArray.map(item => item.title);
        } catch (error) {
          console.error('Error parsing feedback JSON:', error);
          // اگر parse نشد، می‌توانیم رشته اصلی را بفرستیم یا آرایه خالی
          feedbackTitles = [data.feedback];
        }
      };

      const reportData = {
        userId: User.phoneNumber, // دقت کنید که User با حرف بزرگ است
        userName: data.userName,
        eventName: data.eventName,
        eventPlace: data.eventPlace,
        workPlace: data.workPlace || null, // اگر undefined بود، null بفرستید
        eventText: data.eventText,
        interpretation: data.interpretation,
        feedback: feedbackTitles, // آرایه titleهای فیدبک
        feedbackDescription: data.feedbackDescription,
        score: data.score,
        observer: data.observer,
        created_At: data.created_At,
      };

      const response = await axiosInstance.post(`/api/send-report/${User.phoneNumber}`, reportData);

      if (response.status === 200) {
        Toast.show('گزارش با موفقیت به دانشجو ارسال شد', {
          duration: 2500,
          backgroundColor: '#27ae60',
          animation: true,
          containerStyle: { borderRadius: 10 }
        });
      }
    } catch (error: any) {
      console.error('Error sending report:', error);
      const errorMessage = error.response?.data?.error || 'خطا در ارسال گزارش';
      Toast.show(errorMessage, {
        duration: 2000,
        backgroundColor: '#e74c3c',
        animation: true,
        containerStyle: { borderRadius: 10 }
      });
    } finally {
      setSendingReport(false);
    }
  };

  const handleCloseModal = () => {
    setOpenDetailsData(null);
    setPress(false);
  }

  useEffect(() => {
    if (press)
      setOpenDetailsData(data);
  }, [data, press])

  return (
    <View>
      <TouchableWithoutFeedback onPress={() => setPress(true)}>
        <Block
          card
          style={styles.cardContainer}
          padding={sizes.sm}
          marginTop={sizes.sm}
        >
          {/* هدر کارت با نام رویداد و امتیاز */}
          <View style={styles.headerRow}>
            <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(data.score) }]}>
              <Text font="IranSans" style={styles.scoreText} color="#fff">
                {data.score}
              </Text>
              {/* <Text font="IranSans" style={styles.scoreLabelText} color="#fff">
                {getScoreLabel(data.score)}
              </Text> */}
            </View>

            <View style={styles.titleContainer}>
              <Text
                font="IranSans"
                style={styles.eventTitle}
                numberOfLines={1}
              >
                {data.eventName}
              </Text>
              <Text font="IranSans" style={styles.userName}>
                {data.userName}
              </Text>
            </View>
          </View>

          {/* اطلاعات میانی */}
          <View style={styles.infoRow}>
            {data.eventPlace && (
              <View style={styles.infoItem}>
                <Icon name="map-marker" size={16} color="#7f8c8d" />
                <Text font="IranSans" style={styles.infoText} numberOfLines={1}>
                  {data.eventPlace}
                </Text>
              </View>
            )}

            <View style={styles.infoItem}>
              <Icon name="account" size={16} color="#7f8c8d" />
              <Text font="IranSans" style={styles.infoText} numberOfLines={1}>
                {data.observer}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Icon name="calendar" size={16} color="#7f8c8d" />
              <Text font="IranSans" style={styles.infoText}>
                {formatDate(data.created_At)}
              </Text>
            </View>
          </View>

          {/* خط جداکننده */}
          <View style={styles.divider} />

          {/* دکمه‌های عملیات */}
          <View style={styles.actionsRow}>
            {/* دکمه حذف */}
            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={() => setValidationForDelete(true)}
            >
              <Icon name="delete-outline" size={20} color="#e74c3c" />
              <Text font="IranSans" style={[styles.actionText, { color: '#e74c3c' }]}>
                حذف
              </Text>
            </TouchableOpacity>

            {/* دکمه ویرایش */}
            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => setEditData(data)}
            >
              <Icon name="pencil-outline" size={20} color="#f39c12" />
              <Text font="IranSans" style={[styles.actionText, { color: '#f39c12' }]}>
                ویرایش
              </Text>
            </TouchableOpacity>

            {/* دکمه ارسال به دانشجو */}
            <TouchableOpacity
              style={[styles.actionButton, styles.sendButton]}
              onPress={handleSendReport}
              disabled={sendingReport}
            >
              {sendingReport ? (
                <ActivityIndicator size="small" color="#3498db" />
              ) : (
                <>
                  <Icon name="send" size={20} color="#3498db" />
                  <Text font="IranSans" style={[styles.actionText, { color: '#3498db' }]}>
                    ارسال
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* دکمه جزئیات */}
            <TouchableOpacity
              style={[styles.actionButton, styles.detailsButton]}
              onPress={() => setPress(true)}
            >
              <Icon name="eye-outline" size={20} color="#9b59b6" />
              <Text font="IranSans" style={[styles.actionText, { color: '#9b59b6' }]}>
                جزئیات
              </Text>
            </TouchableOpacity>
          </View>

          <ModalDeleteUser
            Title='آیا از حذف رویداد اطمینان دارید؟'
            open={validationForDelete}
            onClose={() => setValidationForDelete(false)}
            handleDelete={handleDeleteEvent}
          />
        </Block>
      </TouchableWithoutFeedback>

      <ModalDetails
        user={User}
        editData={() => setEditData(data)}
        data={openDetailsData}
        onClose={handleCloseModal}
      />
    </View>
  )
};

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreBadge: {
    width: 55,
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  scoreLabelText: {
    fontSize: 10,
    marginTop: 2,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'right',
  },
  userName: {
    fontSize: 13,
    color: '#7f8c8d',
    marginTop: 4,
    textAlign: 'right',
  },
  infoRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  divider: {
    height: 1,
    backgroundColor: '#ecf0f1',
    marginVertical: 8,
  },
  actionsRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-around',
    paddingTop: 8,
  },
  actionButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  deleteButton: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
  },
  editButton: {
    backgroundColor: 'rgba(243, 156, 18, 0.1)',
  },
  sendButton: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
  },
  detailsButton: {
    backgroundColor: 'rgba(155, 89, 182, 0.1)',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});

export default Event;