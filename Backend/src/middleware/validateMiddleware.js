export const validate = (schema) => {
  
  return (req, res, next) => {
    
     const result = schema.safeParse(req.body);

    
    if (!result.success) {
     
      const errorMessage = result.error?.issues?.[0]?.message || "Validation Error";

      
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }

    
    req.body = result.data; 
    
   
    next(); 
  };
};


