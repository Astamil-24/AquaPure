import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F9FC',
    padding: 18
  },
  
  center: {
  alignItems: 'center',
  justifyContent: 'center',
  padding: 30
  },

  brand: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#087EAD'
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 35
  },

  location: {
    color: '#64748B',
    fontSize: 13
  },

  welcome: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 25
  },

  subtitle: {
    color: '#64748B',
    marginTop: 7,
    fontSize: 14
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    marginTop: 22,
    height: 50
  },

  searchInput: {
    flex: 1,
    marginLeft: 10
  },

  banner: {
    backgroundColor: '#087EAD',
    borderRadius: 16,
    padding: 22,
    marginTop: 22
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold'
  },

  bannerText: {
    color: '#E0F2FE',
    marginTop: 8
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#123047',
    marginTop: 25,
    marginBottom: 14
  },

  category: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 10
  },

  activeCategory: {
    backgroundColor: '#087EAD'
  },

  categoryText: {
    color: '#334155'
  },

  activeCategoryText: {
    color: '#FFFFFF'
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: 25
  },

  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 25
  }
});

export default styles;