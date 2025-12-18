/* eslint-disable react-native/no-inline-styles */
/* eslint-disable prettier/prettier */
import { DialogContent, Stack } from "@react-native-material/core";
import React, { useState } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Button, Input, Text } from "../components";
import Modal from "react-native-modal";
import { useTheme } from "../hooks";
import { UserStudentType } from "./Users";
import Toast from "react-native-root-toast";

type PropsModalAddUser = {
  onClose: () => void,
  open: boolean,
  db: any,
  reRender: () => void,
  user: UserStudentType | null | undefined
}

const ModalAddUser = ({ open, onClose, db, reRender, user }: PropsModalAddUser) => {
  const { gradients } = useTheme();
  const [error, setError] = useState({
    fullName: '',
    major: '',
    semester: '',
    phoneNumber: '',
  })
  const [formData, setFormData] = useState({
    fullName: user ? user.fullName : '',
    major: user ? user.major : '',
    semester: user ? user.semester : '',
    phoneNumber: user ? user.phoneNumber?.replace('98', '') : '', // حذف 98 برای نمایش
  });

  const Validation = (data: any) => {
    if (!data.fullName) {
      setError({ ...error, fullName: "نمیتواند خالی باشد" })
      return false
    }
    if (!data.major) {
      setError({ ...error, major: "نمیتواند خالی باشد" })
      return false
    }
    if (!data.semester) {
      setError({ ...error, semester: "نمیتواند خالی باشد" })
      return false
    }
    if (!data.phoneNumber) {
      setError({ ...error, phoneNumber: "شماره تلفن نمیتواند خالی باشد" })
      return false
    }
    // بررسی فرمت شماره تلفن (10 رقم و شروع با 9)
    if (!/^9\d{9}$/.test(data.phoneNumber)) {
      setError({ ...error, phoneNumber: "فرمت شماره صحیح نیست (مثال: 9123456789)" })
      return false
    }
    else
      setError({
        fullName: '',
        major: '',
        semester: '',
        phoneNumber: ''
      })
    return true
  }

  const handlePhoneNumberChange = (text: string) => {
    // فقط اعداد را قبول کن و حداکثر 10 رقم
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
    setFormData({ ...formData, phoneNumber: cleaned });
  }

  const setNewStudent = () => {
    if (Validation(formData))
      db.transaction(
        (tx: any) => {
          // اضافه کردن 98 به ابتدای شماره
          const fullPhoneNumber = '98' + formData.phoneNumber;
          tx.executeSql('insert into users (fullName, major, semester, phoneNumber, created_At) values (?,?,?,?,?)',
            [formData.fullName, formData.major, formData.semester, fullPhoneNumber, new Date().toISOString()]
          );
          reRender();
          Toast.show('کاربر با موفقیت اضافه شد ', {
            duration: 2000,
            backgroundColor: '#44bd32',
            animation: true,
            containerStyle: { borderRadius: 10 }
          });
          onClose();
          setFormData({
            fullName: '',
            major: '',
            semester: '',
            phoneNumber: ''
          });
      }, null);
    else
      Toast.show('لطفا مقادیر را به درستی وارد کنید ', {
        duration: 2000,
        backgroundColor: '#f9ca24',
        animation: true,
        opacity: 10
      })
  }

  const updateStudent = () => {
    if (Validation(formData))
      db.transaction(
        (tx: any) => {
          // اضافه کردن 98 به ابتدای شماره
          const fullPhoneNumber = '98' + formData.phoneNumber;
          tx.executeSql(`update users set fullName = ?, major=?, semester=?, phoneNumber=? where id = ?;`,
            [formData.fullName, formData.major, formData.semester, fullPhoneNumber, user.id]
          );
          reRender();
          Toast.show('کاربر با موفقیت ویرایش شد ', {
            duration: 2000,
            backgroundColor: '#f9ca24',
            animation: true,
            containerStyle: { borderRadius: 10 }
          });
          onClose();
          setFormData({
            fullName: '',
            major: '',
            semester: '',
            phoneNumber: ''
          });
        }, null);
    else
      Toast.show('لطفا مقادیر را به درستی وارد کنید ', {
        duration: 2000,
        backgroundColor: '#f9ca24',
        animation: true,
      })
  }

  return (
    <Modal isVisible={open} onDismiss={onClose}>
      <View style={{ backgroundColor: "#fff", borderRadius: 10 }}>
        <View style={{ alignItems: 'center', marginTop: 10 }}>
          <Text font="IranSans" size={30} lineHeight={40} style={{ margin: 10 }}>
            {user ? "ویرایش دانشجو" : "افزودن دانشجو"}
          </Text>
        </View>
        <View style={{ marginVertical: 10 }}>
          <DialogContent>
            <Stack style={{ direction: 'rtl' }} spacing={20}>
              <Input
                danger={Boolean(error.fullName)}
                onChangeText={(fullName: string) => setFormData({ ...formData, fullName })}
                value={formData.fullName}
                textAlign="right"
                placeholder="نام و نام خانوادگی" />
              {error.fullName ? <Text font="IranSans" align="center" size={12} color="red" style={{ marginTop: -15 }}>
                {error.fullName}
              </Text> : null}

              <Input
                danger={Boolean(error.major)}
                onChangeText={(major: string) => setFormData({ ...formData, major })}
                value={formData.major}
                textAlign="right"
                placeholder="رشته تحصیلی" />
              {error.major ? <Text font="IranSans" align="center" size={12} color="red" style={{ marginTop: -15 }}>
                {error.major}
              </Text> : null}

              <Input
                danger={Boolean(error.semester)}
                onChangeText={(semester: string) => setFormData({ ...formData, semester })}
                value={formData.semester}
                textAlign="right"
                placeholder="ترم" />
              {error.semester ? <Text font="IranSans" align="center" size={12} color="red" style={{ marginTop: -15 }}>
                {error.semester}
              </Text> : null}

              {/* اینپوت شماره تلفن با پیشوند ثابت */}
              <View>
                <View style={styles.phoneInputContainer}>
                  <View style={styles.prefixContainer}>
                    <Text font="Yekan" size={16} color="#666">+98</Text>
                  </View>
                  <TextInput
                    style={[
                      styles.phoneInput,
                      error.phoneNumber && styles.phoneInputError
                    ]}
                    value={formData.phoneNumber}
                    onChangeText={handlePhoneNumberChange}
                    keyboardType="numeric"
                    placeholder="9123456789"
                    placeholderTextColor="#999"
                    maxLength={10}
                    textAlign="left"
                  />
                </View>
                {error.phoneNumber ? <Text font="IranSans" align="center" size={12} color="red" style={{ marginTop: 5 }}>
                  {error.phoneNumber}
                </Text> : null}
              </View>

              {/* پیام راهنما */}
              <View style={styles.infoBox}>
                <Text font="IranSans" size={13} color="#666" align="center" style={{ lineHeight: 22 }}>
                  برای نمایش بازخوردها به دانشجو پیشنهاد میشود قبل از ثبت نام در ربات بله ثبت نام کرده باشد
                </Text>
              </View>

            </Stack>
          </DialogContent>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', marginVertical: 20 }}>
          <Button
            style={{ margin: 10, paddingHorizontal: 20, width: "50%" }}
            gradient={gradients.success}
            onPress={user ? updateStudent : setNewStudent}
          >
            <Text color="#fff" font="Yekan" size={18}>{!user ? "افزودن" : "اعمال تغییرات"}</Text>
          </Button>
          <Button
            gradient={gradients.danger}
            style={{ margin: 10, paddingHorizontal: 20, width: "50%" }}
            onPress={onClose}
          >
            <Text color="#fff" font="Yekan" size={18}>لغو</Text>
          </Button>
        </View>
      </View>
    </Modal>
  )
};

const styles = StyleSheet.create({
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    height: 50,
  },
  phoneInputError: {
    borderColor: '#ff4444',
  },
  prefixContainer: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 6,
    marginRight: 8,
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Yekan',
    color: '#333',
    textAlign: 'left',
    paddingVertical: 10,
  },
  infoBox: {
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#b3d9ff',
    marginTop: 5,
  }
});

export default ModalAddUser;