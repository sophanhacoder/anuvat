import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { joinClassroom, getToken } from "../../api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from '@expo/vector-icons/Ionicons';

// Helper function to get classroom color
const getClassroomColor = (index) => {
  const colors = ['#0068F0', '#1E88E5', '#43A047', '#FB8C00', '#8E24AA', '#E53935'];
  return colors[index % colors.length];
};

export default function Home() {
  const router = useRouter();
  const [classCode, setClassCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchingClassrooms, setFetchingClassrooms] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [joinedClassroom, setJoinedClassroom] = useState(null);
  const [classrooms, setClassrooms] = useState([]);

  /**
   * Load saved classrooms from AsyncStorage on mount
   */
  useEffect(() => {
    loadClassrooms();
  }, []);

  /**
   * Load classrooms from AsyncStorage
   */
  const loadClassrooms = async () => {
    try {
      const saved = await AsyncStorage.getItem("classrooms");
      if (saved) {
        setClassrooms(JSON.parse(saved));
      }
    } catch (error) {
      console.log("Error loading classrooms:", error);
    }
  };

  /**
   * Save classrooms to AsyncStorage
   */
  const saveClassrooms = async (updatedClassrooms) => {
    try {
      await AsyncStorage.setItem("classrooms", JSON.stringify(updatedClassrooms));
    } catch (error) {
      console.log("Error saving classrooms:", error);
    }
  };

  /**
   * NOTE: getMyClassrooms endpoint doesn't exist in API
   * Classrooms will be populated when user joins them
   */

  /**
   * Handle joining a classroom
   */
  const handleJoinClassroom = async () => {
    if (!classCode.trim()) {
      Alert.alert("Error", "Please enter a class code");
      return;
    }

    setLoading(true);

    try {
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem("authToken");
      
      if (!token) {
        Alert.alert("Error", "Please login first");
        router.replace("/screen/login");
        return;
      }
      
      // Call API to join classroom (API handles token automatically via interceptor)
      const result = await joinClassroom(classCode);
      
      console.log("Join classroom result:", result);
      
      // Set the joined classroom data
      const classroomData = result?.classroom || result?.data || result;
      setJoinedClassroom(classroomData);
      
      // Show success modal
      setModalVisible(true);
      
      // Add to classrooms list and save to AsyncStorage
      const updatedClassrooms = [...classrooms, classroomData];
      setClassrooms(updatedClassrooms);
      await saveClassrooms(updatedClassrooms);
      
      // Clear input
      setClassCode("");
    } catch (error) {
      console.log("Join classroom error:", error);
      Alert.alert("Error", typeof error === 'string' ? error : error.message || "Failed to join classroom");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Close the success modal
   */
  const closeModal = () => {
    setModalVisible(false);
    setJoinedClassroom(null);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.menuButton}>
            <Ionicons name="menu" size={28} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.appName}>Anouwot</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="notifications-outline" size={24} color="#1F2937" />
          </TouchableOpacity>
          <View style={styles.avatar}>
            <Ionicons name="person" size={24} color="#6B7280" />
          </View>
        </View>
      </View>

      {/* Join Classroom Card */}
      <View style={styles.joinCard}>
        <Text style={styles.joinTitle}>Join classroom</Text>
        <View style={styles.joinInputContainer}>
          <View style={styles.inputWrapper}>
            <Ionicons name="code-slash" size={20} color="#6B7280" style={styles.codeIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter class code"
              placeholderTextColor="#9CA3AF"
              value={classCode}
              onChangeText={setClassCode}
              editable={!loading}
            />
          </View>
          <TouchableOpacity 
            style={[styles.joinButton, loading && styles.joinButtonDisabled]}
            onPress={handleJoinClassroom}
            disabled={loading}
          >
            <Text style={styles.joinButtonText}>
              {loading ? "Joining..." : "Join"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* To-do List Card */}
      <View style={styles.todoCard}>
        <View style={styles.todoHeader}>
          <Text style={styles.todoTitle}>To-do list</Text>
          <TouchableOpacity style={styles.viewAllButton}>
            <Text style={styles.viewAllText}>view all</Text>
            <Ionicons name="chevron-forward" size={20} color="#1F2937" />
          </TouchableOpacity>
        </View>
        <Text style={styles.noWorkText}>No work coming up</Text>
      </View>

      {/* My Classroom Section */}
      <View style={styles.myClassroomSection}>
        <View style={styles.myClassroomHeader}>
          <Ionicons name="school" size={22} color="#0068F0" style={styles.classroomIcon} />
          <Text style={styles.myClassroomTitle}>My classroom</Text>
        </View>

        {/* Loading State - Remove this since we don't fetch classrooms on load */}
        {classrooms.length === 0 ? (
          /* Empty State */
          <View style={styles.emptyClassroomCard}>
            <Text style={styles.emptyClassroomText}>
              You haven't joined any classroom yet.
            </Text>
          </View>
        ) : (
          /* Classroom Cards */
          classrooms.map((classroom, index) => {
            if (!classroom) return null;
            
            // Get classroom ID - try different possible field names
            const classId = classroom?.id || classroom?.classroomId || classroom?.classId || `temp-${index}`;
            
            return (
              <TouchableOpacity
                key={classroom.id || index}
                style={[styles.classroomCard, { backgroundColor: getClassroomColor(index) }]}
                onPress={() => router.push(`/screen/classroom?id=${classId}`)}
                activeOpacity={0.8}
              >
                {/* Menu Dots */}
                <TouchableOpacity style={styles.menuDotsButton}>
                  <Ionicons name="ellipsis-vertical" size={24} color="#fff" />
                </TouchableOpacity>
                
                {/* Card Content */}
                <View style={styles.cardContent}>
                  {/* Class Name */}
                  <Text style={styles.classroomName} numberOfLines={2}>
                    {classroom?.name || classroom?.className || "Classroom"}
                  </Text>
                  
                  {/* Year/Term */}
                  {(classroom?.year || classroom?.term) && (
                    <Text style={styles.classroomYear}>
                      {classroom?.year || classroom?.term}
                    </Text>
                  )}
                  
                  {/* Info Section */}
                  <View style={styles.classroomInfoSection}>
                    <Text style={styles.classroomInfo}>
                      Lecturer : {classroom?.lecturer || classroom?.teacher || "N/A"} |{" "}
                      {classroom?.day || classroom?.schedule || "N/A"} |{" "}
                      {classroom?.time || classroom?.timeSlot || "N/A"}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Success Icon */}
            <View style={styles.successIconContainer}>
              <Text style={styles.successIcon}>✓</Text>
            </View>

            {/* Success Message */}
            <Text style={styles.modalTitle}>Successfully Joined!</Text>
            <Text style={styles.modalSubtitle}>
              You have been added to the classroom
            </Text>

            {/* Classroom Info */}
            {joinedClassroom && (
              <View style={styles.classroomInfoCard}>
                <Text style={styles.classroomInfoTitle}>
                  {joinedClassroom.name || joinedClassroom.className || "Classroom"}
                </Text>
                <Text style={styles.classroomInfoText}>
                  {joinedClassroom.year || joinedClassroom.term || ""}
                </Text>
                <Text style={styles.classroomInfoText}>
                  Lecturer: {joinedClassroom.lecturer || joinedClassroom.teacher || "N/A"}
                </Text>
                <Text style={styles.classroomInfoText}>
                  {joinedClassroom.day || joinedClassroom.schedule || "N/A"} |{" "}
                  {joinedClassroom.time || joinedClassroom.timeSlot || "N/A"}
                </Text>
              </View>
            )}

            {/* Close Button */}
            <TouchableOpacity style={styles.modalButton} onPress={closeModal}>
              <Text style={styles.modalButtonText}>Got it!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#F5F7FA",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  appName: {
    fontSize: 28,
    fontWeight: "600",
    color: "#1F2937",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  joinCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 24,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#0068F0",
  },
  joinTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
    textAlign: "center",
  },
  joinInputContainer: {
    flexDirection: "row",
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  codeIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
  },
  joinButton: {
    backgroundColor: "#0068F0",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: "center",
  },
  joinButtonDisabled: {
    backgroundColor: "#93C5FD",
  },
  joinButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  todoCard: {
    backgroundColor: "#EEF2FF",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
  },
  todoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  todoTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1F2937",
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewAllText: {
    fontSize: 16,
    color: "#1F2937",
    marginRight: 4,
  },
  noWorkText: {
    fontSize: 15,
    color: "#6B7280",
  },
  myClassroomSection: {
    marginHorizontal: 20,
    marginBottom: 40,
  },
  myClassroomHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  classroomIcon: {
    marginRight: 8,
  },
  myClassroomTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#0068F0",
  },
  classroomCard: {
    borderRadius: 20,
    marginBottom: 16,
    padding: 24,
    paddingTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    minHeight: 140,
    justifyContent: "space-between",
  },
  menuDotsButton: {
    position: "absolute",
    top: 16,
    right: 16,
    padding: 8,
    zIndex: 1,
  },
  cardContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  classroomName: {
    fontSize: 32,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 8,
    lineHeight: 38,
    letterSpacing: 0.5,
  },
  classroomYear: {
    fontSize: 24,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 20,
    opacity: 0.95,
  },
  classroomInfoSection: {
    marginTop: "auto",
    paddingTop: 16,
  },
  classroomInfo: {
    fontSize: 16,
    color: "#fff",
    lineHeight: 22,
    opacity: 0.95,
  },
  emptyClassroomCard: {
    backgroundColor: "#0068F0",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    minHeight: 140,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  emptyClassroomText: {
    fontSize: 18,
    color: "#fff",
    textAlign: "center",
    opacity: 0.9,
  },
  loadingContainer: {
    backgroundColor: "#F3F4F6",
    padding: 32,
    borderRadius: 16,
    alignItems: "center",
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
    marginTop: 12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    width: "85%",
    maxWidth: 400,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  successIcon: {
    fontSize: 48,
    color: "#10B981",
    fontWeight: "bold",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 24,
    textAlign: "center",
  },
  classroomInfoCard: {
    backgroundColor: "#F3F4F6",
    padding: 20,
    borderRadius: 16,
    width: "100%",
    marginBottom: 24,
  },
  classroomInfoTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0068F0",
    marginBottom: 8,
  },
  classroomInfoText: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 4,
  },
  modalButton: {
    backgroundColor: "#0068F0",
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: "100%",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
