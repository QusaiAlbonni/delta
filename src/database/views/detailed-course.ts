import { DataSource } from "typeorm";
import { Course } from "../entities";

export function getCourseView(connection: DataSource){
  return connection
        .createQueryBuilder()
        .from(Course, 'c')
        .select('c.id', 'id')
        .addSelect('c.title', 'title')
        .addSelect('c.description', 'description')
        .addSelect('c.subject_id', 'subjectId')
        .addSelect('c.teacher_id', 'teacherId')
        .addSelect('c.image', 'image')
        .addSelect('c.price', 'price')
        .addSelect('c.created_at', 'createdAt')
        .addSelect('c.updated_at', 'updatedAt')
        .addSelect('SUM(cv.length)', 'totalPlayTime')
        .addSelect('COUNT(DISTINCT cv.id)', 'numOfVideos')
        .addSelect('COUNT(DISTINCT cf.id)', 'numOfFiles')
        .leftJoin('course_videos', 'cv', 'cv.course_id = c.id')
        .leftJoin('course_files', 'cf', 'cf.course_id = c.id')
        .groupBy('c.id')
        .addGroupBy('c.title')
        .addGroupBy('c.description')
        .addGroupBy('c.subject_id')
        .addGroupBy('c.teacher_id')
        .addGroupBy('c.image')
        .addGroupBy('c.price')
        .addGroupBy('c.created_at')
        .addGroupBy('c.updated_at');
}