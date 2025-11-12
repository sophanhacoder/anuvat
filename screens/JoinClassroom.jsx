import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert } from 'react-native';
import { joinClassroom } from '../api';
import InputField from '../components/InputField';
import ButtonPrimary from '../components/ButtonPrimary';
import ModalPopup from '../components/ModalPopup';
import { COLORS } from '../constants/colors';

export default function JoinClassroom({ visible, onClose, onSuccess }) {
  const [classCode, setClassCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [joinedClassroom, setJoinedClassroom] = useState(null);

  const handleJoin = async () => {
    if (!classCode.trim()) {
      Alert.alert('Error', 'Please enter a class code');
      return;
    }

    try {
      setLoading(true);
      const response = await joinClassroom(classCode);
      setJoinedClassroom(response);
      setShowSuccess(true);
      setClassCode('');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to join classroom');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    onClose();
    if (onSuccess) {
      onSuccess(joinedClassroom);
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.header}>
              <Text style={styles.title}>Join Classroom</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.instruction}>
              Ask your teacher for the class code, then enter it here
            </Text>

            <InputField
              label="Class Code"
              value={classCode}
              onChangeText={setClassCode}
              placeholder="e.g., 3V6P6N"
              style={styles.input}
            />

            <ButtonPrimary
              title="Join"
              onPress={handleJoin}
              loading={loading}
            />

            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ModalPopup
        visible={showSuccess}
        onClose={handleSuccessClose}
        title="Successfully Joined!"
        message={`You've joined ${joinedClassroom?.name || joinedClassroom?.className || 'the classroom'}`}
        type="success"
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 20,
    color: COLORS.gray[600],
  },
  instruction: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  cancelButton: {
    marginTop: 12,
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
});
