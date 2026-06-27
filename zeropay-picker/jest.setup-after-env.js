// React 19 concurrent mode에서 act() 환경 설정
// setupFilesAfterEnv에서 설정해야 jest-expo preset setup 이후에 적용됨
global.IS_REACT_ACT_ENVIRONMENT = true;
