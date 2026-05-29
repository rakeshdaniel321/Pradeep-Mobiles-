export const catchAsync = (fn) => {
  return (req, res, next) => {
  //Global Handler sending...
    fn(req, res, next).catch(next); 
  };
};
