/* eslint-disable prettier/prettier */
import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Block, Button, Text } from '../components';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../hooks';
import axiosInstance from '../services/axiosInstance';
import Toast from "react-native-root-toast";
import formatDate from '../services/toPersianDate';

type PropsModalDetails = {
    onClose: () => void,
    editData: () => void,
    data: any,
    user: any,
}

const ModalDetails = ({ onClose, data, user, editData }: PropsModalDetails) => {
    const [sendingReport, setSendingReport] = useState<boolean>(false);

    // تابع parse کردن feedback
    const parseFeedback = (feedbackString: string | null): FeedbackItem[] => {
        if (!feedbackString) return [];
        try {
            const parsed = JSON.parse(feedbackString);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    // تابع تبدیل امتیاز به رنگ
    const getScoreColor = (score: string) => {
        const color = {
            'ضعیف': '#e74c3c',
            'خوب': '#e67e22',
            'خیلی خوب': '#f39c12',
            'عالی': '#27ae60',
        }
        return color[score] || color[0];
    };

    // تابع ارسال گزارش به دانشجو
    const handleSendReport = async () => {
        if (!user?.phoneNumber) {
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
                userId: user.phoneNumber, // دقت کنید که User با حرف بزرگ است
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

            const response = await axiosInstance.post(`/api/send-report/${user.phoneNumber}`, reportData);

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

    if (!data) { return null; }

    const selectedFeedbacks = parseFeedback(data.feedback);

    return (
        <Modal visible={Boolean(data)} onDismiss={onClose} animationType="slide">
            <Block style={styles.container}>
                {/* هدر */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <FontAwesome name="close" size={22} color="#e74c3c" />
                    </TouchableOpacity>

                    <View style={styles.userInfo}>
                        <View style={styles.avatarContainer}>
                            <MaterialCommunityIcons name="account-circle" size={50} color="#3498db" />
                        </View>
                        <View style={styles.userDetails}>
                            <Text font="IranSans" style={styles.userName}>
                                {user?.fullName}
                            </Text>
                            <Text font="IranSans" style={styles.userMajor}>
                                {user?.major} - ترم {user?.semester}
                            </Text>
                            <Text font="IranSans" style={styles.dateText}>
                                {formatDate(data.created_At)}
                            </Text>
                        </View>
                    </View>
                </View>

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* کارت امتیاز */}
                    <View style={[styles.scoreCard, { backgroundColor: getScoreColor(data.score) }]}>
                        <View style={styles.scoreContent}>
                            <Text font="IranSans" size={20} style={styles.scoreNumber}>
                                {data.score}
                            </Text>
                            {/* <Text font="IranSans" style={styles.scoreLabel}>
                                {data.score}
                            </Text> */}
                        </View>
                        <MaterialCommunityIcons name="star-circle" size={40} color="rgba(255,255,255,0.3)" />
                    </View>

                    {/* اطلاعات رویداد */}
                    <View style={styles.section}>
                        <Text font="IranSans" style={styles.sectionTitle}>
                            <MaterialCommunityIcons name="clipboard-text" size={20} color="#3498db" /> اطلاعات رویداد
                        </Text>

                        <View style={styles.infoCard}>
                            <InfoRow
                                icon="tag"
                                label="نام رویداد"
                                value={data.eventName}
                            />
                            <View style={styles.divider} />

                            <InfoRow
                                icon="map-marker"
                                label="محل رویداد"
                                value={data.eventPlace}
                            />
                            <View style={styles.divider} />

                            {data.workPlace && (
                                <>
                                    <InfoRow
                                        icon="hospital-building"
                                        label="محل کار"
                                        value={data.workPlace}
                                    />
                                    <View style={styles.divider} />
                                </>
                            )}

                            <InfoRow
                                icon="account-eye"
                                label="مشاهده‌گر"
                                value={data.observer}
                            />
                        </View>
                    </View>

                    {/* شرح رویداد */}
                    {data.eventText && (
                        <View style={styles.section}>
                            <Text font="IranSans" style={styles.sectionTitle}>
                                <MaterialCommunityIcons name="text-box" size={20} color="#9b59b6" /> شرح رویداد
                            </Text>
                            <View style={styles.textCard}>
                                <Text font="IranSans" style={styles.textContent}>
                                    {data.eventText}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* تفسیر */}
                    {data.interpretation && (
                        <View style={styles.section}>
                            <Text font="IranSans" style={styles.sectionTitle}>
                                <MaterialCommunityIcons name="lightbulb" size={20} color="#f39c12" /> تفسیر و نتیجه‌گیری
                            </Text>
                            <View style={[styles.textCard, { borderRightColor: '#f39c12' }]}>
                                <Text font="IranSans" style={styles.textContent}>
                                    {data.interpretation}
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* بخش بازخوردها - متمایز شده */}
                    {selectedFeedbacks.length > 0 && (
                        <View style={styles.feedbackSection}>
                            <View style={styles.feedbackHeader}>
                                <MaterialCommunityIcons name="comment-check" size={24} color="#fff" />
                                <Text font="IranSans" style={styles.feedbackTitle}>
                                    بازخوردهای ثبت شده
                                </Text>
                            </View>

                            <View style={styles.feedbackContent}>
                                <View style={styles.feedbackTagsContainer}>
                                    {selectedFeedbacks.map((feedback) => (
                                        <View key={feedback.id} style={styles.feedbackTag}>
                                            <MaterialCommunityIcons name="check-circle" size={16} color="#27ae60" />
                                            <Text font="IranSans" style={styles.feedbackTagText}>
                                                {feedback.title}
                                            </Text>
                                        </View>
                                    ))}
                                </View>

                                {/* توضیحات بازخورد */}
                                {data.feedbackDescription && (
                                    <View style={styles.feedbackDescriptionContainer}>
                                        <Text font="IranSans" style={styles.feedbackDescriptionLabel}>
                                            توضیحات تکمیلی:
                                        </Text>
                                        <Text font="IranSans" style={styles.feedbackDescriptionText}>
                                            {data.feedbackDescription}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}

                    {/* اگر فقط توضیحات بازخورد باشد بدون تگ */}
                    {selectedFeedbacks.length === 0 && data.feedbackDescription && (
                        <View style={styles.feedbackSection}>
                            <View style={styles.feedbackHeader}>
                                <MaterialCommunityIcons name="comment-text" size={24} color="#fff" />
                                <Text font="IranSans" style={styles.feedbackTitle}>
                                    بازخورد
                                </Text>
                            </View>
                            <View style={styles.feedbackContent}>
                                <Text font="IranSans" style={styles.feedbackDescriptionText}>
                                    {data.feedbackDescription}
                                </Text>
                            </View>
                        </View>
                    )}

                    <View style={{ height: 20 }} />
                </ScrollView>

                {/* دکمه‌های پایین */}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.backButton]}
                        onPress={onClose}
                    >
                        <MaterialCommunityIcons name="arrow-right" size={20} color="#fff" />
                        <Text font="IranSans" style={styles.buttonText}>بازگشت</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.editButton]}
                        onPress={() => {
                            editData();
                            onClose();
                        }}
                    >
                        <MaterialCommunityIcons name="pencil" size={20} color="#fff" />
                        <Text font="IranSans" style={styles.buttonText}>ویرایش</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.sendButton]}
                        onPress={handleSendReport}
                        disabled={sendingReport}
                    >
                        {sendingReport ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="send" size={20} color="#fff" />
                                <Text font="IranSans" style={styles.buttonText}>ارسال</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </Block>
        </Modal>
    );
};

// کامپوننت سطر اطلاعات
const InfoRow = ({ icon, label, value }: { icon: string, label: string, value: string }) => (
    <View style={styles.infoRow}>
        <View style={styles.infoLabelContainer}>
            <MaterialCommunityIcons name={icon as any} size={18} color="#7f8c8d" />
            <Text font="IranSans" style={styles.infoLabel}>{label}</Text>
        </View>
        <Text font="IranSans" style={styles.infoValue}>{value || '—'}</Text>
    </View>
);

export default ModalDetails;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f6fa',
    },
    header: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 20,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    closeButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        padding: 8,
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        borderRadius: 20,
    },
    userInfo: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
    },
    avatarContainer: {
        marginLeft: 15,
    },
    userDetails: {
        flex: 1,
        alignItems: 'flex-end',
    },
    userName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    userMajor: {
        fontSize: 14,
        color: '#7f8c8d',
        marginTop: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#95a5a6',
        marginTop: 4,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
    },
    scoreCard: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    scoreContent: {
        alignItems: 'flex-end',
    },
    scoreNumber: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
    },
    scoreLabel: {
        fontSize: 18,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 4,
    },
    section: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 12,
        textAlign: 'right',
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    infoRow: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    infoLabelContainer: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 8,
    },
    infoLabel: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    infoValue: {
        fontSize: 15,
        color: '#2c3e50',
        fontWeight: '600',
        flex: 1,
        textAlign: 'left',
        marginLeft: 10,
    },
    divider: {
        height: 1,
        backgroundColor: '#ecf0f1',
    },
    textCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        borderRightWidth: 4,
        borderRightColor: '#9b59b6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    textContent: {
        fontSize: 15,
        color: '#34495e',
        lineHeight: 28,
        textAlign: 'right',
    },
    // استایل‌های بخش بازخورد - متمایز شده
    feedbackSection: {
        marginTop: 24,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
    feedbackHeader: {
        backgroundColor: '#27ae60',
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 20,
        gap: 10,
    },
    feedbackTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    feedbackContent: {
        backgroundColor: '#fff',
        padding: 16,
    },
    feedbackTagsContainer: {
        flexDirection: 'row-reverse',
        flexWrap: 'wrap',
        gap: 10,
    },
    feedbackTag: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        backgroundColor: 'rgba(39, 174, 96, 0.1)',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: 'rgba(39, 174, 96, 0.3)',
        gap: 6,
    },
    feedbackTagText: {
        fontSize: 13,
        color: '#27ae60',
        fontWeight: '600',
    },
    feedbackDescriptionContainer: {
        marginTop: 16,
        padding: 16,
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        borderRightWidth: 4,
        borderRightColor: '#27ae60',
    },
    feedbackDescriptionLabel: {
        fontSize: 13,
        color: '#7f8c8d',
        marginBottom: 8,
        textAlign: 'right',
    },
    feedbackDescriptionText: {
        fontSize: 15,
        color: '#2c3e50',
        lineHeight: 26,
        textAlign: 'right',
    },
    // دکمه‌ها
    buttonContainer: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ecf0f1',
        gap: 10,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    backButton: {
        backgroundColor: '#95a5a6',
    },
    editButton: {
        backgroundColor: '#f39c12',
    },
    sendButton: {
        backgroundColor: '#3498db',
    },
    buttonText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#fff',
    },
});