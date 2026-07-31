import { useState, useEffect } from 'react';

interface UseTypewriterOptions {
  words: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseAfterType?: number;
  pauseAfterDelete?: number;
}

export function useTypewriter({
  words,
  typeSpeed = 80,
  deleteSpeed = 50,
  pauseAfterType = 2000,
  pauseAfterDelete = 400,
}: UseTypewriterOptions) {
  const [text, setText] = useState('');
  const [wordIndex, setWordIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const currentWord = words[wordIndex];

    if (!isDeleting && text === currentWord) {
      // Finished typing, wait before deleting
      timeout = setTimeout(() => setIsDeleting(true), pauseAfterType);
    } else if (isDeleting && text === '') {
      // Finished deleting, move to next word
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      // If we're starting a new word, wait pauseAfterDelete before typing the first letter
      const isStartingNewWord = !isDeleting && text === '';
      const speed = isStartingNewWord ? pauseAfterDelete : (isDeleting ? deleteSpeed : typeSpeed);
      
      timeout = setTimeout(() => {
        setText((prev) => {
          if (isDeleting) {
            return prev.slice(0, -1);
          } else {
            return currentWord.substring(0, prev.length + 1);
          }
        });
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, wordIndex, words, typeSpeed, deleteSpeed, pauseAfterType, pauseAfterDelete]);

  return { text, isDeleting };
}
