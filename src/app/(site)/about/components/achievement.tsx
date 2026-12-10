import { listCertificates } from '@/lib/content';
import AchievementView from './achievement-view';

const Achievement = async () => {
  const certificates = await listCertificates();

  return <AchievementView certificates={certificates} />;
};

export default Achievement;
