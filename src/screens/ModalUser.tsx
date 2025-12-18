import { DialogContent, Stack } from "@react-native-material/core";
import React, { useState } from "react";
import { View } from "react-native";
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

const ModalAddUser =  ({ open, onClose, db, reRender, user }: PropsModalAddUser) => {
  const {gradients} = useTheme();
  const [error , setError] = useState({
    fullName : '',
    major : '',
    semester : '',
  })
  const [formData, setFormData] = useState({
    fullName: user? user.fullName: '',
    major: user? user.major: '',
    semester: user? user.semester: '',
  });

  const Validation = ( data : any) => {
    if ( !data.fullName ) {
      setError({ ...error , fullName: "نمیتواند خالی  باشد "})
      return false
    }
    if ( !data.major ) {
      setError({ ...error , major: "نمیتواند خالی  باشد "})
      return false
    }
    if ( !data.semester ) {
      setError({ ...error , semester: "نمیتواند خالی  باشد "})
      return false
    }
    else 
    setError({
      fullName : '',
      major : '',
      semester : ''
    })
    return true
  }

  const setNewStudent = () => {
    if (Validation(formData))
     db.transaction(
       (tx : any) => {
         tx.executeSql("insert into users (fullName, major, semester, created_At) values (?,?,?,?)",
         [formData.fullName, formData.major, formData.semester, new Date().toISOString()]
         );
         reRender();
         Toast.show('کابر با موفقیت اضافه شد ', {
          duration: 2000,
          // duration: Toast.durations.SHORT,
          backgroundColor: '#44bd32',
          animation: true,
          containerStyle : {borderRadius : 10}
        }); 
         onClose();
         setFormData({
              fullName:'',
              major: '',
              semester: ''
         });
     }, null);
     else
     Toast.show('لطفا مقادیر را به درستی وارد کنید ',{
      duration : 2000,
      backgroundColor : '#f9ca24',
      animation : true,
      opacity : 10
     })
  }

  const updateStudent = () => {
    if(Validation(formData))
    db.transaction(
       (tx:any) => {
         tx.executeSql(`update users set fullName = ?, major=?, semester=? where id = ?;`,
         [formData.fullName, formData.major, formData.semester, user.id]
         );
         reRender();
         Toast.show('کابر با موفقیت ویرایش شد ', {
          duration: 2000,
          backgroundColor: '#f9ca24',
          animation: true,
          containerStyle : {borderRadius : 10}
        });
         onClose();
         setFormData({
              fullName:'',
              major: '',
              semester: ''
         });
     }, null);
     else 
     Toast.show('لطفا مقادیر را به درستی وارد کنید ',{
      duration : 2000,
      backgroundColor : '#f9ca24',
      animation : true,
     })
  }

  return (
    <Modal isVisible={open} onDismiss={onClose}>
      <View style={{ backgroundColor: "#fff", borderRadius: 10 }} >
        <View style={{ alignItems: 'center', marginTop: 10 }} >
          <Text font="IranSans" size={30} lineHeight={40} style={{ margin : 10 }} > افزودن دانشجو </Text>
        </View>
        <View style={{ marginVertical: 10 }} >
          <DialogContent>
            <Stack style={{ direction: 'rtl' }} spacing={20}>
              <Input  
              danger={Boolean(error.fullName)}
              onChangeText={ (fullName : string) => setFormData({...formData, fullName})} 
              value={formData.fullName} 
              textAlign="right" 
              placeholder='نام و نام خانوادگی' />

              <Input
              danger={Boolean(error.major)}
              onChangeText={(major: string ) => setFormData({...formData, major})} 
              value={formData.major}  
              textAlign='right' 
              placeholder='رشته تحصیلی' />

              <Input 
              danger={Boolean(error.semester)}
              onChangeText={(semester : string) => setFormData({...formData, semester})} 
              value={formData.semester} 
              textAlign='right' 
              placeholder='ترم' />


            </Stack>
          </DialogContent>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', marginVertical: 20 }} >
          <Button
            style={{ margin: 10 , paddingHorizontal : 20 , width : "50%" }}
            gradient={gradients.success}
            onPress={user? updateStudent :setNewStudent}
          >
            <Text color='#fff' font="Yekan" size={18} >{!user?"افزودن":"اعمال تغییرات"}</Text>
          </Button>
          <Button
            gradient={gradients.danger}
            style={{ margin: 10 , paddingHorizontal : 20 , width : "50%" }}
            onPress={onClose}
          >
            <Text color='#fff' font="Yekan" size={18} >لغو</Text>
          </Button>
        </View>
      </View>
    </Modal>
  )
};

export default ModalAddUser;