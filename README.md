# 📅 App de Registro de Citas Universitarias

Aplicación móvil desarrollada con **React Native** y **Expo**, que
permite registrar citas universitarias y guardar los datos en archivos
**JSON** y **TXT** directamente en el almacenamiento del dispositivo.

## 📌 Características principales

-   Registro de nombre, matrícula, servicio, fecha y hora.
-   DateTimePicker para selección de fecha.
-   Dropdowns para elegir servicio, hora y minuto.
-   Guardado en archivos TXT y JSON usando StorageAccessFramework.
-   Validación completa de datos.
-   Interfaz limpia y moderna.

## 🛠️ Tecnologías utilizadas

-   React Native
-   Expo
-   TypeScript
-   @react-native-community/datetimepicker
-   react-native-element-dropdown
-   expo-file-system (legacy)
-   StorageAccessFramework

## 🚀 Instalación

``` bash
npm install
npx expo install expo-file-system
npx expo install @react-native-community/datetimepicker
npm install react-native-element-dropdown
npm start
```

## 📁 Archivos generados

### JSON

Contiene todos los datos de la cita en formato estructurado.

### TXT

Formato legible con resumen de los datos ingresados.
