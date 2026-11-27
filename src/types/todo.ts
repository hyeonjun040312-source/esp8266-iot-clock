/**
 * 할 일(To-Do) 항목 인터페이스
 */
export interface Todo {
  /** 할 일의 고유 식별자 */
  id: string;
  /** 할 일 내용 */
  title: string;
  /** 완료 여부 */
  completed: boolean;
  /** 생성 일시 (선택 항목) */
  createdAt?: string;
}

/**
 * TodoItem 컴포넌트의 Props 인터페이스
 */
export interface TodoItemProps {
  /** 표시할 할 일 객체 */
  todo: Todo;
  /** 완료 상태 토글 핸들러 */
  onToggle: (id: string) => void;
  /** 할 일 삭제 핸들러 */
  onDelete: (id: string) => void;
  /** 할 일 내용 수정 핸들러 (선택 항목) */
  onUpdate?: (id: string, newTitle: string) => void;
}
