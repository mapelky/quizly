import { Button } from '@heroui/react';

export default function BookmarkButton({ question, bookmarked, onToggleBookmark }) {
  return <Button variant="ghost" className="bookmark-button" aria-pressed={bookmarked} onPress={() => onToggleBookmark(question.id)}>{bookmarked ? 'Usuń z powtórki' : 'Oznacz do powtórki'}</Button>;
}
