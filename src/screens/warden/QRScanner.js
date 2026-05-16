import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Vibration,
} from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';
import { getRequestById } from '../../services/supabase';
import { COLORS } from '../../constants/colors';

const QRScanner = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [validatedRequest, setValidatedRequest] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = async ({ type, data }) => {
    setScanned(true);
    Vibration.vibrate();

    try {
      const qrData = JSON.parse(data);
      
      if (!qrData.request_id || !qrData.student_id || !qrData.validity) {
        Alert.alert('Invalid QR Code', 'This QR code is not valid for this system');
        setScanned(false);
        return;
      }

      const result = await getRequestById(qrData.request_id);
      
      if (result.success) {
        const request = result.data;
        
        if (request.status !== 'wardenApproved') {
          Alert.alert('Invalid Pass', 'This pass is not approved');
          setScanned(false);
          return;
        }

        const now = new Date();
        const departureTime = new Date(request.departure_date);
        const returnTime = new Date(request.return_date);

        if (now < departureTime) {
          Alert.alert('Not Yet Valid', `This pass is valid from ${departureTime.toLocaleString()}`);
          setScanned(false);
          return;
        }

        if (now > returnTime) {
          Alert.alert('Expired', 'This pass has expired');
          setScanned(false);
          return;
        }

        setValidatedRequest(request);
      } else {
        Alert.alert('Error', 'Invalid request ID');
        setScanned(false);
      }
    } catch (error) {
      Alert.alert('Invalid QR Code', 'Unable to read this QR code');
      setScanned(false);
    }
  };

  const handleConfirmExit = () => {
    Alert.alert(
      'Exit Confirmed',
      'Student exit has been recorded successfully',
      [
        { text: 'OK', onPress: () => {
          setValidatedRequest(null);
          setScanned(false);
        }}
      ]
    );
  };

  const handleViewDetails = () => {
    navigation.navigate('Approval', { requestId: validatedRequest.id });
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>No access to camera</Text>
      </View>
    );
  }

  if (validatedRequest) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            setValidatedRequest(null);
            setScanned(false);
          }}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>QR Scanner</Text>
          <View style={styles.logo}>
            <Text style={styles.logoText}>🏢</Text>
          </View>
          <View style={styles.shieldIcon}>
            <Text style={styles.shieldText}>🛡️</Text>
          </View>
          <TouchableOpacity style={styles.notificationIcon}>
            <Text style={styles.notificationText}>🔔</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.scannerArea}>
          <View style={styles.validationCard}>
            <View style={styles.validationHeader}>
              <View style={styles.checkIcon}>
                <Text style={styles.checkText}>✓</Text>
              </View>
              <Text style={styles.validationTitle}>Pass Validated</Text>
              <View style={[styles.statusTag, { backgroundColor: COLORS.approved }]}>
                <Text style={styles.statusText}>APPROVED</Text>
              </View>
            </View>
            
            <Text style={styles.validationDescription}>
              Authorized for Weekend Leave
            </Text>
            
            <View style={styles.studentInfoCard}>
              <Text style={styles.studentInfoLabel}>STUDENT</Text>
              <Text style={styles.studentName}>{validatedRequest.student_name}</Text>
              <Text style={styles.studentId}>ID: {validatedRequest.roll_number}</Text>
              <Text style={styles.returnTime}>
                RETURN BY {new Date(validatedRequest.return_date).toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </Text>
              <Text style={styles.hostelBlock}>Hostel Block C</Text>
            </View>
            
            <View style={styles.passIdSection}>
              <Text style={styles.passId}>Pass ID: #OUT-882-XQ-24</Text>
              <TouchableOpacity style={styles.infoIcon}>
                <Text style={styles.infoText}>ℹ️</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.viewDetailsButton]}
                onPress={handleViewDetails}
              >
                <Text style={styles.viewDetailsButtonText}>VIEW DETAILS</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.confirmButton]}
                onPress={handleConfirmExit}
              >
                <Text style={styles.confirmButtonText}>CONFIRM EXIT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>QR Scanner</Text>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏢</Text>
        </View>
        <View style={styles.shieldIcon}>
          <Text style={styles.shieldText}>🛡️</Text>
        </View>
        <TouchableOpacity style={styles.notificationIcon}>
          <Text style={styles.notificationText}>🔔</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.scannerArea}>
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
        
        <View style={styles.scannerOverlay}>
          <View style={styles.scannerFrame} />
          <Text style={styles.scannerText}>
            Position QR code within the frame to scan
          </Text>
        </View>
        
        {scanned && (
          <TouchableOpacity
            style={styles.rescanButton}
            onPress={() => setScanned(false)}
          >
            <Text style={styles.rescanButtonText}>Tap to Scan Again</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1F2937',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#FFFFFF',
  },
  backArrow: {
    fontSize: 24,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  logo: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 20,
  },
  shieldIcon: {
    padding: 5,
  },
  shieldText: {
    fontSize: 16,
  },
  notificationIcon: {
    padding: 5,
  },
  notificationText: {
    fontSize: 20,
  },
  scannerArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
  },
  scannerText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  rescanButton: {
    position: 'absolute',
    bottom: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  rescanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  validationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    margin: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  validationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  checkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.approved,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  checkText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  validationTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  validationDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 20,
  },
  studentInfoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  studentInfoLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 5,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 3,
  },
  studentId: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 3,
  },
  returnTime: {
    fontSize: 12,
    color: '#1F2937',
    fontWeight: '500',
    marginBottom: 3,
  },
  hostelBlock: {
    fontSize: 12,
    color: '#6B7280',
  },
  passIdSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  passId: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  infoIcon: {
    padding: 5,
  },
  infoText: {
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  viewDetailsButton: {
    backgroundColor: '#6B7280',
  },
  viewDetailsButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: COLORS.primary,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  permissionText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default QRScanner;
