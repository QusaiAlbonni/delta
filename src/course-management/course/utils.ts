import { Course } from '@/database/entities';
import { Visibility } from '../types/visibility.enum';
import { DetailedCourseResponseDto } from './dto/response.dto';

export function filterContentByVisibility(course: DetailedCourseResponseDto) {
  course.videos.forEach((video) => {
    if (video.visibility === Visibility.PRIVATE) video.link = null;
  });
  course.files.forEach((file) => {
    if (file.visibility === Visibility.PRIVATE) file.link = null;
  });
  course.canAccess = false;
  return course;
}

export function getTotalCourseTime(course: DetailedCourseResponseDto) {
  let time = 0;
  course.videos.forEach((vid) => {
    time += vid.length;
  });
  return time;
}