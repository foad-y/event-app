import React, { useState } from 'react';
import dayjs from 'dayjs';
import {TouchableWithoutFeedback ,TouchableOpacity,View} from 'react-native';
import { useNavigation } from '@react-navigation/core';
import Text from './Text';
import Block from './Block';
import Image from './Image';
import {useTheme, useTranslation} from '../hooks';
import {IArticle} from '../constants/types';
import Button from './Button';
import {UserStudentType} from '../screens/Users'
import { FAB, IconButton, Stack } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import ModalDeleteUser from '../screens/ModalDeleteUser';
import ModalUser from '../screens/ModalUser';
import Toast from 'react-native-root-toast';




interface PropsUserType {
    user: UserStudentType,
    db: any,
    reRender: () => void,
    exitToBack : () => void
}

const User = ({user, db, reRender , exitToBack} : PropsUserType) => {
  const navigation = useNavigation();
  const {colors, gradients, icons, sizes} = useTheme();
  const  [validationForDelete , setValidationForDelete] = useState<boolean>(false);
  const  [dataForEdit , setDataForEdit] = useState<boolean>(false);
  // render card for Newest & Fashion
  // if (category?.id !== 1) {

    
    const handleEvent = () => {
      exitToBack();
      navigation.navigate("Events",{user})
    }

    const handleDelete = (id: number) => {
         db.transaction(
           (tx : any) => {
             tx.executeSql("delete from users where id = ?",[id]);
             tx.executeSql("delete from events where userId = ?",[id]);
             reRender();
             Toast.show('کاربر با موفقیت حذف شد ', {
              duration: 2000,
              backgroundColor: '#ff3838',
              animation: true,
              containerStyle : {borderRadius : 10}
            });
             setValidationForDelete(false);
           },
         null,
         );
    };

    return (
      <TouchableWithoutFeedback onPress={handleEvent}  >
        <Block  card style={{  flexDirection : 'row-reverse' ,justifyContent : 'space-between' }} padding={sizes.sm} marginTop={sizes.sm}>
          {/* <Image height={100} resizeMode="cover" source={{uri: image}} /> */}
         {/* article category */}
            <View style={{ width : '68%'  }} >
            <Text
              font='IranSans'
              size={22}
              marginTop={sizes.s}
              transform="uppercase"
              marginLeft={sizes.xs}
              style={{  padding : 6, textAlign:"right" }}
              // gradient={gradients.primary}
              >
                {user.fullName}
            </Text>

            <Text font='IranSans' style={{ textAlign:"right" }} color='gray'> {user.major} - {user.semester} </Text>
            </View>
            <View style={{  flexDirection : 'row' }} >
            <TouchableOpacity >
            <IconButton onPress={() => setValidationForDelete(true)} icon={props => <Icon name="delete" {...props} />} color='red' />
            </TouchableOpacity>
            <TouchableOpacity>
              <IconButton onPress={() => setDataForEdit(true)} icon={props => <Icon name="pencil" {...props} />} color='#f9ca24' />
            </TouchableOpacity>
            </View>

         <ModalDeleteUser
            Title='ایا از حذف دانشجو اطمینان دارید؟'
            open={validationForDelete}
            onClose={() => setValidationForDelete(false)}
            handleDelete={() => handleDelete(user.id)}
         />

         <ModalUser
            open={dataForEdit}
            onClose={() => setDataForEdit(false)}
            db={db}
            reRender={reRender}
            user={user}
          />
        </Block>
      </TouchableWithoutFeedback>
      // <View style={{ 
      //   flexDirection : 'row-reverse',
      //   justifyContent : 'space-between',
      //   // borderWidth : 1,
      //   padding : 15,
      //   margin : 10,
      //   elevation : 3,
      //   backgroundColor : '#fff',
      //   borderRadius : 20,

      //     }} >
      //   <View style={{ padding : 5 , margin : 5 }} >
      //     <Text h5 style={{ fontSize : 30 }} >سیده اکبر حاج حسین زرصی </Text>
      //   </View>
      //   <View style={{ 
      //     flexDirection : 'row',
      //     }} >
      //     <TouchableOpacity  >
      //       {/* <Text>x</Text> */}
      //       <IconButton icon={props => <Icon name="delete" {...props} />} color='red' />
      //     </TouchableOpacity>
      //     <TouchableOpacity  >
      //     <IconButton icon={props => <Icon name="pencil" {...props} />} color='#f9ca24' />
      //     </TouchableOpacity>
      //   </View>
      // </View>
    );
  

  // render card for Popular
//   return (
//     <TouchableWithoutFeedback onPress={onPress}>
//       <Block card white padding={0} marginTop={sizes.sm}>
//         <Image
//           background
//           resizeMode="cover"
//           radius={sizes.cardRadius}
//           source={{uri: image}}>
//           <Block color={colors.overlay} padding={sizes.padding}>
//             <Text h4 white marginBottom={sizes.sm}>
//               {title}
//             </Text>
//             <Text p white>
//               {description}
//             </Text>
//             {/* user details */}
//             <Block row marginTop={sizes.xxl}>
//               <Image
//                 radius={sizes.s}
//                 width={sizes.xl}
//                 height={sizes.xl}
//                 source={{uri: user?.avatar}}
//                 style={{backgroundColor: colors.white}}
//               />
//               <Block justify="center" marginLeft={sizes.s}>
//                 <Text p white semibold>
//                   {user?.name}
//                 </Text>
//                 <Text p white>
//                   {user?.department}
//                 </Text>
//               </Block>
//             </Block>
//           </Block>
//         </Image>
//       </Block>
//     </TouchableWithoutFeedback>
//   );
};

export default User;
