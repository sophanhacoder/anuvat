import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { getClassroomDetails, getClassroomAssignments, getClassroomMaterials } from "../../api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Classroom() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const classroomId = params.id;

  const [loading, setLoading] = useState(true);
  const [classroom, setClassroom] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [activeTab, setActiveTab] = useState("stream"); // stream, classwork, people

  /**
   * Fetch classroom details, assignments, and materials
   */
  useEffect(() => {
    fetchClassroomData();
  }, []);

  const fetchClassroomData = async () => {
    try {
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem("authToken");
      
      if (!token) {
        Alert.alert("Error", "Please login first");
        router.replace("/screen/login");
        return;
      }

      console.log("Fetching classroom data for ID:", classroomId);

      // Try to fetch from API first
      try {
        // Fetch classroom details (API handles token via interceptor)
        const classroomResult = await getClassroomDetails(classroomId);
        console.log("Classroom details:", classroomResult);
        const classroomData = classroomResult?.classroom || classroomResult?.data || classroomResult;
        setClassroom(classroomData);

        // Fetch assignments
        const assignmentsResult = await getClassroomAssignments(classroomId);
        console.log("Assignments:", assignmentsResult);
        const assignmentsData = assignmentsResult?.assignments || assignmentsResult?.data || assignmentsResult || [];
        setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);

        // Fetch materials
        const materialsResult = await getClassroomMaterials(classroomId);
        console.log("Materials:", materialsResult);
        const materialsData = materialsResult?.materials || materialsResult?.data || materialsResult || [];
        setMaterials(Array.isArray(materialsData) ? materialsData : []);
      } catch (apiError) {
        console.log("API Error:", apiError, "- Using mock data instead");
        
        // Use mock data if API fails
        setClassroom({
          id: classroomId,
          name: "Introduction to Computer Science",
          className: "CS101",
          year: "2024/2025",
          term: "Semester 1",
          lecturer: "Dr. John Smith",
          teacher: "Dr. John Smith",
          day: "Mon, Wed, Fri",
          schedule: "Mon, Wed, Fri",
          time: "10:00 AM - 11:30 AM",
          timeSlot: "10:00 AM - 11:30 AM",
          studentCount: 45,
        });

        setAssignments([
          {
            id: "1",
            title: "Assignment 1: Introduction to Programming",
            name: "Assignment 1: Introduction to Programming",
            dueDate: "Nov 20, 2025",
            points: 100,
            status: "assigned",
          },
          {
            id: "2",
            title: "Quiz 1: Variables and Data Types",
            name: "Quiz 1: Variables and Data Types",
            dueDate: "Nov 15, 2025",
            points: 50,
            status: "assigned",
          },
          {
            id: "3",
            title: "Lab Exercise 1: Hello World",
            name: "Lab Exercise 1: Hello World",
            dueDate: "Nov 18, 2025",
            points: 25,
            status: "submitted",
          },
        ]);

        setMaterials([
          {
            id: "1",
            title: "Course Syllabus",
            name: "Course Syllabus",
            type: "pdf",
          },
          {
            id: "2",
            title: "Lecture 1: Introduction",
            name: "Lecture 1: Introduction",
            type: "slides",
          },
          {
            id: "3",
            title: "Reading Material: Chapter 1",
            name: "Reading Material: Chapter 1",
            type: "document",
          },
        ]);
      }
    } catch (error) {
      console.log("Error fetching classroom data:", error);
      Alert.alert("Error", typeof error === 'string' ? error : error.message || "Failed to load classroom");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0068F0" />
        <Text style={styles.loadingText}>Loading classroom...</Text>
      </View>
    );
  }

  if (!classroom) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Classroom not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIconButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Text style={styles.icon}>👤</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Text style={styles.icon}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Classroom Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          {classroom.name || classroom.className}
        </Text>
        <Text style={styles.bannerSubtitle}>
          {classroom.year || classroom.term}
        </Text>
        <Text style={styles.bannerInfo}>
          {classroom.lecturer || classroom.teacher} •{" "}
          {classroom.day || classroom.schedule}
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "stream" && styles.activeTab]}
          onPress={() => setActiveTab("stream")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "stream" && styles.activeTabText,
            ]}
          >
            Stream
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "classwork" && styles.activeTab]}
          onPress={() => setActiveTab("classwork")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "classwork" && styles.activeTabText,
            ]}
          >
            Classwork
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "people" && styles.activeTab]}
          onPress={() => setActiveTab("people")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "people" && styles.activeTabText,
            ]}
          >
            People
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <ScrollView style={styles.content}>
        {activeTab === "stream" && (
          <View>
            {/* Upcoming Section */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Upcoming</Text>
              {assignments.length === 0 ? (
                <Text style={styles.emptyText}>No work due soon</Text>
              ) : (
                assignments.slice(0, 3).map((assignment, index) => (
                  <View key={index} style={styles.assignmentItem}>
                    <View style={styles.assignmentIcon}>
                      <Text style={styles.assignmentIconText}>📄</Text>
                    </View>
                    <View style={styles.assignmentInfo}>
                      <Text style={styles.assignmentTitle}>
                        {assignment.title || assignment.name}
                      </Text>
                      <Text style={styles.assignmentDue}>
                        Due {assignment.dueDate || "Soon"}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* Announcements */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Announcements</Text>
              <Text style={styles.emptyText}>No announcements yet</Text>
            </View>
          </View>
        )}

        {activeTab === "classwork" && (
          <View>
            {/* Classwork List */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>All Assignments</Text>
              {assignments.length === 0 ? (
                <Text style={styles.emptyText}>
                  No assignments posted yet
                </Text>
              ) : (
                assignments.map((assignment, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.assignmentCard}
                    onPress={() => {
                      // Navigate to assignment details
                    }}
                  >
                    <View style={styles.assignmentCardHeader}>
                      <Text style={styles.assignmentCardIcon}>📄</Text>
                      <View style={styles.assignmentCardInfo}>
                        <Text style={styles.assignmentCardTitle}>
                          {assignment.title || assignment.name}
                        </Text>
                        <Text style={styles.assignmentCardDue}>
                          Due: {assignment.dueDate || "No due date"}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.assignmentCardPoints}>
                      {assignment.points || 100} points
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>
        )}

        {activeTab === "people" && (
          <View>
            {/* Teacher Section */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Teacher</Text>
              <View style={styles.personItem}>
                <View style={styles.personAvatar}>
                  <Text style={styles.personAvatarText}>👨‍🏫</Text>
                </View>
                <Text style={styles.personName}>
                  {classroom.lecturer || classroom.teacher || "Teacher"}
                </Text>
              </View>
            </View>

            {/* Students Section */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Classmates</Text>
                <Text style={styles.cardCount}>
                  {classroom.studentCount || 0}
                </Text>
              </View>
              <Text style={styles.emptyText}>
                Student list not available
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
    marginTop: 12,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: "#6B7280",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#0068F0",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: "#fff",
  },
  backIconButton: {
    padding: 8,
  },
  backIcon: {
    fontSize: 24,
    color: "#1F2937",
  },
  headerRight: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    padding: 8,
  },
  icon: {
    fontSize: 20,
    color: "#1F2937",
  },
  banner: {
    backgroundColor: "#0068F0",
    padding: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  bannerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: "#E0F2FE",
    marginBottom: 8,
  },
  bannerInfo: {
    fontSize: 14,
    color: "#E0F2FE",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#0068F0",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
  activeTabText: {
    color: "#0068F0",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 16,
  },
  cardCount: {
    fontSize: 16,
    color: "#6B7280",
  },
  emptyText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontStyle: "italic",
  },
  assignmentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  assignmentIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  assignmentIconText: {
    fontSize: 20,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1F2937",
    marginBottom: 4,
  },
  assignmentDue: {
    fontSize: 13,
    color: "#6B7280",
  },
  assignmentCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#0068F0",
  },
  assignmentCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  assignmentCardIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  assignmentCardInfo: {
    flex: 1,
  },
  assignmentCardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },
  assignmentCardDue: {
    fontSize: 13,
    color: "#6B7280",
  },
  assignmentCardPoints: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0068F0",
  },
  personItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  personAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  personAvatarText: {
    fontSize: 24,
  },
  personName: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1F2937",
  },
});
