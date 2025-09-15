import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, Alert, Pressable, Image, TextInput, TouchableOpacity, ToastAndroid, ScrollView } from 'react-native';
import * as Location from 'react-native-location';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Logo from '../assets/image/carlogo.png';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HomeScreen = () => {
    const navigation = useNavigation();

    const [cari, setCari] = useState('');
    const [list, setList] = useState([]);
    const [selesai, setSelesai] = useState([]);
    const [data, setData] = useState({
        nik: '',
        password: '',
        name: ''
    });

    useEffect(() => {
        getData();
        return () => { };
    }, []);

    const today = new Date();
    console.log(today.toLocaleDateString("Asia-Jakarta"));

    const getData = async () => {
        try {
            let nik = await AsyncStorage.getItem('nik');
            let password = await AsyncStorage.getItem('password');
            let name = await AsyncStorage.getItem('name');
            if (nik !== null) {
                setData({
                    nik: nik,
                    password: password,
                    name: name
                });
                readData(nik);
            }
        } catch (e) {
            // error reading value
        }
    };

    const searchList = async (value) => {
        console.log('value', value);

        try {
            const responseAktif = await axios.post(`http://10.10.10.158:5000/list/searchAktif?nik=${data.nik}`, {
                cari: value.cari,
            });
            const responseSelesai = await axios.post(`http://10.10.10.158:5000/list/searchSelesai?nik=${data.nik}`, {
                cari: value.cari,
            });
            if (responseAktif.data.status == 200) {
                setList(responseAktif.data.data);
                setSelesai(responseSelesai.data.data);
                ToastAndroid.show(responseAktif.data.metadata, ToastAndroid.SHORT);
            }
        } catch (error) {
            console.log(error);
            ToastAndroid.show("Gagal mencari data", ToastAndroid.SHORT);
        }
    };

    const readData = async (value) => {
        console.log('value', value);
        try {
            const aktif = await axios.get(`http://10.10.10.158:5000/list/aktif?nik=${value}`);
            const selesai = await axios.get(`http://10.10.10.158:5000/list/selesai?nik=${value}`);
            if (aktif.data.status == 200) {
                ToastAndroid.show(aktif.data.metadata, ToastAndroid.SHORT);
                setList(aktif.data.data);
                setSelesai(selesai.data.data);
            }
        } catch (error) {
            console.log(error);
            ToastAndroid.show("Gagal menampilkan list", ToastAndroid.SHORT);
        }
    };

    const listDone = async (value) => {
        console.log('value', value);

        try {
            const response = await axios.put(`http://10.10.10.158:5000/list/done?id=${value}`);
            const aktif = await axios.get(`http://10.10.10.158:5000/list/aktif?nik=${data.nik}`);
            const selesai = await axios.get(`http://10.10.10.158:5000/list/selesai?nik=${data.nik}`);
            if (response.data.status == 200) {
                ToastAndroid.show(response.data.metadata, ToastAndroid.SHORT);
                setList(aktif.data.data);
                setSelesai(selesai.data.data);
            }
        } catch (error) {
            console.log(error);
            ToastAndroid.show("Gagal mengubah list", ToastAndroid.SHORT);
        }
    };

    const DeleteList = async (value) => {
        console.log('Deleting item with id:', value);

        try {
            const response = await axios.delete(`http://10.10.10.158:5000/list?id=${value}`);
            console.log('Delete response:', response.data);

            if (response.data.status == 200) {
                const aktif = await axios.get(`http://10.10.10.158:5000/list/aktif?nik=${data.nik}`);
                const selesai = await axios.get(`http://10.10.10.158:5000/list/selesai?nik=${data.nik}`);
                setList(aktif.data.data);
                setSelesai(selesai.data.data);
                ToastAndroid.show(response.data.metadata, ToastAndroid.SHORT);
            } else {
                console.log('Failed to delete item:', response.data.message);
                ToastAndroid.show("Gagal menghapus list", ToastAndroid.SHORT);
            }
        } catch (error) {
            console.log('Error deleting item:', error);
            ToastAndroid.show("Gagal menghapus list", ToastAndroid.SHORT);
        }
    };
    const [displayCurrentAddress, setdisplayCurrentAddress] = useState("we are loading your location");
    const [locationServicesEnabled, setlocationServicesEnable] = useState(false);

    useEffect(() => {
        checkIfLocationEnable();
        getCurrentLocation();
    }, []);

    const checkIfLocationEnable = async () => {
        let enabled = await Location.hasServicesEnabledAsync();
        if (!enabled) {
            Alert.alert(
                "Location services not enabled",
                "Please enabled the location services",
                [
                    {
                        text: "Cancel",
                        onPress: () => console.log("Cancel Pressed"),
                        style: "cancel"
                    },
                    { text: "OK", onPress: () => console.log("OK Pressed") }
                ]
            );
        } else {
            setlocationServicesEnable(enabled);
        }
    };

    const getCurrentLocation = async () => {
        let { Status } = await Location.requestForegroundPermissionAsync();

        if (Status !== "granted") {
            Alert.alert(
                "Permission denied",
                "Allow the app to use the location services",
                [
                    {
                        text: "Cancel",
                        onPress: () => console.log("Cancel Pressed"),
                        style: "cancel"
                    },
                    { text: "OK", onPress: () => console.log("OK Pressed") }
                ]
            );
        };
        const { coords } = await Location.getCurrentPositionAsync();

        if (coords) {
            const { latitude, longitude } = coords;

            let response = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            for (let item of response) {
                let address = `${item.name} ${item.city} ${item.postalcode}`;
                setdisplayCurrentAddress(address);
            }
        }
    };

    const calculateTotalSaldo = () => {
        const activeTotal = list.reduce((total, item) => total + item.jumlah, 0);
        const completedTotal = selesai.reduce((total, item) => total + item.jumlah, 0);
        return activeTotal + completedTotal;
    };

    return (
        <ScrollView>
            <SafeAreaView>
                <View style={{ flexDirection: 'row', alignItems: "center", backgroundColor: "black", padding: 10 }}>
                    <View>
                        <Text style={{ fontSize: 18, fontWeight: "bold", color: 'white' }}>Carwash</Text>
                        <Text>{displayCurrentAddress}</Text>
                    </View>
                </View>

                <View style={{ padding: 1, margin: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 2, borderColor: "black", borderRadius: 10, backgroundColor: "white" }}>
                    <TextInput
                        onChangeText={(cari) => setCari(cari)}
                        value={cari}
                        placeholder='Search Items or More' />
                    <Icon
                        onPress={async () => {
                            searchList({ cari: cari })
                        }}
                        name='magnify' size={30} color="black" />
                </View>

                <View style={{ marginLeft: 10, marginTop: 20 }}>
                    <Text style={{ size: 100, color: '#0A4D68', fontWeight: 'bold' }}>Cucian Belum Selesai</Text>

                    {list.map((item, index) => (
                        <View
                            key={index}
                            style={{
                                width: "100%",
                                height: 150,
                                paddingLeft: 10,
                                paddingVertical: 10,
                                marginBottom: 10,
                                borderRadius: 10,
                                flexDirection: 'row',
                                alignItems: 'center',
                                backgroundColor: '#41B06E',
                            }}
                        >
                            <View>
                                <TouchableOpacity
                                    onPress={async () => await listDone(item.id)}
                                >
                                    <Icon name="check-bold" color={'#0A4D68'} size={20} />
                                </TouchableOpacity>
                            </View>

                            <View style={{ size: 50, color: '#0A4D68', fontWeight: 'bold', marginLeft: 10 }}>
                                <Text style={{ size: 50, color: 'orange', fontWeight: 'bold' }}>{item.kegiatan}</Text>
                                <Text style={{ size: 50, color: 'white', fontWeight: 'bold' }}>Jenis {item.kendaraan}</Text>
                                <Text style={{ size: 50, color: '#000', fontWeight: 'bold' }}>Rp. {item.jumlah} Ribu</Text>
                                <Text style={{ size: 50, color: '#000', fontWeight: 'bold' }}>{item.tanggal}</Text>
                                {/* Icons moved below */}
                                <View style={{
                                    flexDirection: "row",
                                    marginTop: 10,
                                    alignItems: 'center'
                                }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            navigation.navigate('EditScreen', {
                                                list_id: item.id,
                                                kegiatan: item.kegiatan,
                                                kendaraan: item.kendaraan,
                                                jumlah: item.jumlah
                                            });
                                        }}
                                    >
                                        <Icon name="pencil" color={'orange'} size={25} style={{ marginRight: 10 }} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={async () => await DeleteList(item.id)}
                                    >
                                        <Icon name="trash-can" color={'red'} size={25} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))}

                    <Text style={{ color: '#0A4D68', marginTop: 20, fontWeight: 'bold' }}>
                        Cucian Telah Selesai
                    </Text>
                    {selesai.map((item, index) => (
                        <View
                            key={index}
                            style={{
                                width: "100%",
                                height: 150,
                                paddingLeft: 10,
                                paddingVertical: 10,
                                marginBottom: 10,
                                borderRadius: 10,
                                borderWidth: 2,
                                borderColor: 'grey',
                                flexDirection: 'row',
                                backgroundColor: '#e0e0e0',
                            }}
                        >
                            <View style={{ size: 50, color: '#0A4D68', fontWeight: 'bold', marginLeft: 10 }}>
                                <Text style={{ size: 50, color: 'orange', fontWeight: 'bold' }}>{item.kegiatan}</Text>
                                <Text style={{ size: 50, color: 'black', fontWeight: 'bold' }}>Jenis {item.kendaraan}</Text>
                                <Text style={{ size: 50, color: '#088395', fontWeight: 'bold' }}>Rp {item.jumlah} Ribu</Text>
                                <Text style={{ size: 50, color: '#05BFDB', fontWeight: 'bold' }}>{item.tanggal}</Text>
                                {/* Icons moved below */}
                                <View style={{
                                    flexDirection: "row",
                                    marginTop: 10,
                                    alignItems: 'center'
                                }}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            navigation.navigate('EditScreen', {
                                                list_id: item.id,
                                                kegiatan: item.kegiatan,
                                                kendaraan: item.kendaraan,
                                                jumlah: item.jumlah
                                            });
                                        }}
                                    >
                                        <Icon name="pencil" color={'grey'} size={25} style={{ marginRight: 10 }} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={async () => await DeleteList(item.id)}
                                    >
                                        <Icon name="trash-can" color={'red'} size={25} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                    position: 'relative',
                    marginTop: 100,
                    backgroundColor: 'black'
                }}>
                </View>
                {/* Display Total Saldo */}
                <View style={{ margin: 20, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: 18, fontWeight: "bold", color: '#0A4D68' }}>
                        Total Saldo: Rp. {calculateTotalSaldo()} Ribu
                    </Text>
                </View>


                <TouchableOpacity style={{
                    width: 300,
                    height: 50,
                    backgroundColor: 'orange',
                    borderRadius: 10,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: 20,
                    marginBottom: 20,
                    marginHorizontal: 50
                }} onPress={() => navigation.navigate("SplashScreen")}>
                    <Text style={{ fontWeight: 'bold', color: 'white' }}>Log Out</Text>
                </TouchableOpacity>

            </SafeAreaView>
        </ScrollView>
    );
};

export default HomeScreen;

const styles = StyleSheet.create({});
