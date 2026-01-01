import React from 'react';
import Link from 'next/link';

interface ReviewCardProps {
  id: number;
  title: string;
  image: string;
  preview: string;
  fullArticle?: string;
}

const ReviewCard: React.FC<ReviewCardProps> = ({ id, title, image, preview }) => {
  return (
    <div style={styles.card}>
      <img src={image} alt={title} style={styles.image} />
      <div style={styles.content}>
        <h2 style={styles.title}>{title}</h2>
        <p style={styles.preview}>{preview}</p>
        <Link href={`/reviews/${id}`}>
          <button style={styles.button}>Read More</button>
        </Link>
      </div>
    </div>
  );
};

export default ReviewCard;

// Inline styles for the component
const styles = {
  card: {
    maxWidth: '350px',
    borderRadius: '10px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
    overflow: 'hidden',
    backgroundColor: '#fff',
    transition: 'transform 0.3s ease',
    margin: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    textAlign: 'center',
  } as React.CSSProperties,
  image: {
    width: '100%',           // Fit image within card width
    height: '200px',          // Fixed height for consistency
    objectFit: 'contain',     // Contain the image without cropping or zooming
    borderTopLeftRadius: '10px',
    borderTopRightRadius: '10px',
  } as React.CSSProperties,
  content: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  } as React.CSSProperties,
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px',
  } as React.CSSProperties,
  preview: {
    fontSize: '1rem',
    color: '#666',
    lineHeight: '1.6',
    marginBottom: '15px',
  } as React.CSSProperties,
  button: {
    backgroundColor: '#0070f3',
    color: 'white',
    padding: '10px 15px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
    marginTop: '10px',
  } as React.CSSProperties,
};