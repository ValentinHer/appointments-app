import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  StyleSheet
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {EncodingType, StorageAccessFramework, writeAsStringAsync} from 'expo-file-system/legacy';
import { Dropdown } from 'react-native-element-dropdown';

const App = () => {
  const [nombre, setNombre] = useState('');
  const [matricula, setMatricula] = useState('');
  const [servicioSeleccionado, setServicioSeleccionado] = useState('');
  const [fecha, setFecha] = useState(new Date());
  const [hora, setHora] = useState('08');
  const [minuto, setMinuto] = useState('00');
  const [mostrarDatePicker, setMostrarDatePicker] = useState(false);

  const serviciosData = [
      {label: "Asesoría Académica", value: "Asesoría Académica"},
      {label: "Servicios Escolares", value: "Servicios Escolares"},
      {label: "Biblioteca", value: "Biblioteca"},
      {label: "Sala de Cómputo", value: "Centro de Cómputo"},
      {label: "Orientación Psicológica", value: "Orientación Psicológica"},
      {label: "Trámites Administrativos", value: "Trámites Administrativos"},,
  ];

  const hours = Array.from({length: 24},  (_, i) => 
    (i >= 8 && i <= 16) ? i : null
  ).filter(i => i !== null).map(hour => hour.toString().length == 2 ? hour : `0${hour}`).map(hour => ({label: hour.toString(), value: hour.toString()}));

  const minutes = Array.from({ length: 60 }, (_, i) => i).map(minute => minute.toString().length == 2 ? minute : `0${minute}`).map(minute => ({label: minute.toString(), value: minute.toString()}));

  const onChangeFecha = (event, selectedDate) => {
    setMostrarDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setFecha(selectedDate);
    }
  };

  const formatearFecha = (date) => {
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const validarDatos = () => {
    if (!nombre.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu nombre');
      return false;
    }
    if (!matricula.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu matrícula');
      return false;
    }
    if (!servicioSeleccionado) {
      Alert.alert('Error', 'Por favor selecciona un servicio');
      return false;
    }
    if (!hora) {
      Alert.alert('Error', 'Por favor selecciona una hora');
      return false;
    }
    if (!minuto) {
      Alert.alert('Error', 'Por favor selecciona el minuto');
      return false;
    }
    return true;
  };

  const guardarCita = async () => {
    if (!validarDatos()) return;

    const permissions = await StorageAccessFramework.requestDirectoryPermissionsAsync();
    
    if(permissions.granted) {
      const directoryUri = permissions.directoryUri;

      await createJsonFile(directoryUri);
      await createTxtFile(directoryUri);

      setNombre('');
      setMatricula('')
      setServicioSeleccionado('');
      setFecha(new Date());
      setHora('08');
      setMinuto('00');

      Alert.alert("Cita guardada exitosamente");
    }
  }

  const createJsonFile = async (directoryUri) => {
    const datosCita = {
      nombre,
      matricula,
      servicio: servicioSeleccionado,
      fecha: formatearFecha(fecha),
      hora: `${hora}:${minuto} ${parseInt(hora) >= 12 ? 'PM' : 'AM'}`,
      registrado: new Date().toLocaleString('es-MX')
    };

    try {

      const jsonFile = JSON.stringify(datosCita, null, 2);

      const timestamp = Date.now();
      const fileName = `cita_${nombre}_${timestamp}.json`

      const fileUri = await StorageAccessFramework.createFileAsync(directoryUri, fileName, 'application/json');

      await writeAsStringAsync(fileUri, jsonFile, {encoding: EncodingType.UTF8});

      console.log("Archivo JSON creado !!!");
    } catch (error) {
      console.error('Archivo JSON no creado!!', error);
    }
  }

  const createTxtFile = async (directoryUri) => {
    try {
      
      const timestamp = Date.now();

      const txtContent = `
        CITA 
        ==================
        Nombre: ${nombre}
        Matrícula: ${matricula}
        Servicio: ${servicioSeleccionado}
        Fecha: ${formatearFecha(fecha)}
        Hora: ${hora}:${minuto} ${parseInt(hora) >= 12 ? 'PM' : 'AM'}
        Registrado: ${new Date().toLocaleString('es-MX')}`;

      const txtFileName = `cita_${nombre}_${timestamp}.txt`;
      
      const fileUri = await StorageAccessFramework.createFileAsync(directoryUri, txtFileName, 'text/plain');
      await writeAsStringAsync(fileUri, txtContent, {encoding: EncodingType.UTF8});

      console.log("Archivo TXT creado !!!");
    } catch (error) {
      console.error('Archivo TXT no creado!!', error);
    }
  }

  return (
    <View style={styles.container}>
      <View style={{paddingTop: 45}} >
        <Text style={styles.headerTitle}>Citas Universitarias</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nombre Completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Juan Pérez"
            value={nombre}
            onChangeText={setNombre}
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Matrícula</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: 2021134"
            value={matricula}
            onChangeText={setMatricula}
            keyboardType="numeric"
            placeholderTextColor="#9ca3af"
          />
        </View>

        <View style={styles.inputGroup} >
          <Text style={styles.label} >Servicio</Text>
            <Dropdown
              style={{backgroundColor: 'white', paddingTop: 14, paddingInline: 14, paddingBottom: 14, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db'}}
              placeholderStyle={{}}
              selectedTextStyle={{}}
              data={serviciosData}
              maxHeight={300}
              labelField="label"
              valueField="value"
              placeholder={ "Selecciona el servicio"}
              value={servicioSeleccionado}
              onChange={(item) => {
                setServicioSeleccionado(item.value);
              }}
            />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Fecha</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setMostrarDatePicker(true)}
          >
            <Text style={styles.dateText}>{formatearFecha(fecha)}</Text>
          </TouchableOpacity>
          
          {mostrarDatePicker && (
            <DateTimePicker
              value={fecha}
              mode="date"
              display="default"
              onChange={onChangeFecha}
              minimumDate={new Date()}
            />
          )}
        </View>

        <View>
          <Text style={styles.label}>Hora</Text>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Dropdown
              style={{flex: 1, backgroundColor: 'white', paddingTop: 14, paddingInline: 14, paddingBottom: 14, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db'}}
              placeholderStyle={{}}
              selectedTextStyle={{}}
              data={hours}
              maxHeight={200}
              labelField="label"
              valueField="value"
              placeholder={ "Hora"}
              value={hora}
              onChange={(item) => {
                setHora(item.value);
              }}
            />

            <Text style={{marginInline: 5, fontSize: 24}} >:</Text>

            <Dropdown
              style={{flex: 1, backgroundColor: 'white', paddingTop: 14, paddingInline: 14, paddingBottom: 14, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db'}}
              placeholderStyle={{}}
              selectedTextStyle={{}}
              data={minutes}
              maxHeight={200}
              labelField="label"
              valueField="value"
              autoScroll={false}
              placeholder={ "Minuto"}
              value={minuto}
              onChange={(item) => {
                setMinuto(item.value);
              }}
            />

            <Text style={{marginLeft: 10}} >
              {parseInt(hora) >= 12 ? 'PM' : 'AM'}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={guardarCita} >
          <Text style={styles.saveButtonText}>Guardar Cita</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: '#3b82f6',
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1089b9ff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.9,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    color: '#111827',
  },
  dropdown: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#111827',
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: '#9ca3af',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#6b7280',
  },
  dropdownList: {
    backgroundColor: 'white',
    marginTop: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    maxHeight: 250,
  },
  dropdownItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#111827',
  },
  dateButton: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  dateText: {
    fontSize: 16,
    color: '#111827',
  },
  saveButton: {
    backgroundColor: '#1089b9ff',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  summary: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 15,
    color: '#6b7280',
    marginBottom: 6,
    lineHeight: 22,
  },
});

export default App;