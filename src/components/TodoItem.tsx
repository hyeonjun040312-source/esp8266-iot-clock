"use client";

import React, { useState, useRef, useEffect } from "react";
import { TodoItemProps } from "../types/todo";

/**
 * 개별 할 일(To-Do) 항목을 표시하고 상호작용(토글, 수정, 삭제)을 처리하는 컴포넌트
 */
export default function TodoItem({
  todo,
  onToggle,
  onDelete,
  onUpdate,
}: TodoItemProps) {
  // 수정 모드 상태 관리
  const [isEditing, setIsEditing] = useState(false);
  // 수정 중인 제목 텍스트 상태 관리
  const [editTitle, setEditTitle] = useState(todo.title);

  // 수정 입력창 포커스를 위한 ref
  const inputRef = useRef<HTMLInputElement>(null);

  // 수정 모드 진입 시 입력창에 포커스 부여
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // 수정 모드 시작 핸들러
  const handleStartEdit = () => {
    setEditTitle(todo.title);
    setIsEditing(true);
  };

  // 수정 내용 저장 핸들러
  const handleSaveEdit = () => {
    const trimmedTitle = editTitle.trim();
    if (trimmedTitle && trimmedTitle !== todo.title) {
      onUpdate?.(todo.id, trimmedTitle);
    } else {
      // 빈 문자열이거나 변경이 없으면 원래 제목으로 복원
      setEditTitle(todo.title);
    }
    setIsEditing(false);
  };

  // 수정 취소 핸들러
  const handleCancelEdit = () => {
    setEditTitle(todo.title);
    setIsEditing(false);
  };

  // 키보드 이벤트 핸들러 (Enter: 저장, Escape: 취소)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  return (
    <li className="group flex items-center justify-between gap-3 p-3 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg shadow-sm transition duration-150 ease-in-out">
      {/* 완료 여부 체크박스 및 제목 영역 */}
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={() => onToggle(todo.id)}
          aria-label={todo.completed ? "할 일 미완료로 변경" : "할 일 완료로 변경"}
          className={`flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
            todo.completed
              ? "bg-blue-500 border-blue-500 text-white"
              : "border-gray-300 hover:border-blue-400 bg-white"
          }`}
        >
          {todo.completed && (
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </button>

        {isEditing ? (
          // 수정 모드 입력창
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSaveEdit}
            className="w-full px-2 py-1 text-sm text-gray-800 border border-blue-400 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        ) : (
          // 일반 표시 모드
          <span
            onDoubleClick={handleStartEdit}
            className={`text-sm truncate select-none cursor-pointer flex-1 ${
              todo.completed
                ? "line-through text-gray-400"
                : "text-gray-800 hover:text-gray-900"
            }`}
            title={todo.title}
          >
            {todo.title}
          </span>
        )}
      </div>

      {/* 작업 버튼 영역 (수정 및 삭제) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 focus-within:opacity-100">
        {isEditing ? (
          <>
            {/* 저장 버튼 */}
            <button
              type="button"
              onClick={handleSaveEdit}
              className="p-1 text-xs text-blue-600 hover:text-blue-700 font-medium rounded hover:bg-blue-50 transition"
              aria-label="수정 내용 저장"
            >
              저장
            </button>
            {/* 취소 버튼 */}
            <button
              type="button"
              onClick={handleCancelEdit}
              className="p-1 text-xs text-gray-500 hover:text-gray-700 rounded hover:bg-gray-100 transition"
              aria-label="수정 취소"
            >
              취소
            </button>
          </>
        ) : (
          <>
            {/* 수정 버튼 */}
            {onUpdate && (
              <button
                type="button"
                onClick={handleStartEdit}
                disabled={todo.completed}
                className={`p-1.5 rounded transition ${
                  todo.completed
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                }`}
                aria-label="할 일 수정"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
              </button>
            )}

            {/* 삭제 버튼 */}
            <button
              type="button"
              onClick={() => onDelete(todo.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition"
              aria-label="할 일 삭제"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </>
        )}
      </div>
    </li>
  );
}
