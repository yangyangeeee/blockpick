import Button from '../components/Button'
import styles from './HomePage.module.css'

function HomePage() {
  return (
    <main className={styles.page}>
      <p className={`font-display ${styles.logo}`}>BlockPick</p>
      <h1 className={styles.title}>
        내 조건에 맞는
        <br />
        골목을 찾아드려요
      </h1>
      <p className={styles.description}>서울시 상권 데이터로 창업 적합도를 계산해요.</p>
      <Button>조건 입력 시작하기</Button>
    </main>
  )
}

export default HomePage
